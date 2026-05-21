import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Plant, PlantCondition, generateId } from '../utils/plantHelpers';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface PlantContextType {
  plants: Plant[];
  loading: boolean;
  addPlant: (plant: Omit<Plant, 'id' | 'conditions' | 'status'>) => Promise<void>;
  updatePlant: (id: string, updates: Partial<Plant>) => Promise<void>;
  deletePlant: (id: string) => Promise<void>;
  addCondition: (plantId: string, condition: Omit<PlantCondition, 'id' | 'date'>) => Promise<void>;
  getPlant: (id: string) => Plant | undefined;
  completedReminders: string[];
  toggleReminder: (reminderId: string) => Promise<void>;
}

const PlantContext = createContext<PlantContextType | undefined>(undefined);

const REMINDERS_KEY = '@hydrogrow_reminders';

export function PlantProvider({ children }: { children: ReactNode }) {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [completedReminders, setCompletedReminders] = useState<string[]>([]);

  // Load data on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      // Load plants from Supabase
      const { data: plantsData, error } = await supabase
        .from('plants')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase error loading plants:', error);
      }

      if (plantsData) {
        // Map database columns to Plant interface properties
        const formattedPlants: Plant[] = plantsData.map((p: any) => ({
          id: p.id,
          name: p.name,
          typeId: p.type_id,
          methodId: p.method_id,
          plantedDate: p.planted_date,
          notes: p.notes,
          photoUri: p.photo_uri,
          conditions: p.conditions || [],
          status: p.status || 'normal',
        }));
        setPlants(formattedPlants);
      }

      // Load reminders from local storage (we keep this local for now)
      try {
        const remindersData = await AsyncStorage.getItem(REMINDERS_KEY);
        if (remindersData) {
          setCompletedReminders(JSON.parse(remindersData));
        }
      } catch (e) {
        // Ignore AsyncStorage errors
      }
    } catch (error) {
      console.warn('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const addPlant = async (plantData: Omit<Plant, 'id' | 'conditions' | 'status'>) => {
    // Format data for database (snake_case)
    const newDbPlant = {
      name: plantData.name,
      type_id: plantData.typeId,
      method_id: plantData.methodId,
      planted_date: plantData.plantedDate,
      notes: plantData.notes,
      photo_uri: plantData.photoUri,
      conditions: [], // Store as JSONB in Supabase
      status: 'normal',
    };

    const { data, error } = await supabase
      .from('plants')
      .insert([newDbPlant])
      .select()
      .single();

    if (error) {
      console.error('Error adding plant to Supabase:', error);
      throw error;
    }

    // Add to local state
    if (data) {
      const newPlant: Plant = {
        id: data.id,
        name: data.name,
        typeId: data.type_id,
        methodId: data.method_id,
        plantedDate: data.planted_date,
        notes: data.notes,
        photoUri: data.photo_uri,
        conditions: data.conditions || [],
        status: data.status || 'normal',
      };
      setPlants(prev => [newPlant, ...prev]);
    }
  };

  const updatePlant = async (id: string, updates: Partial<Plant>) => {
    // Convert to snake_case for DB
    const dbUpdates: any = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.typeId !== undefined) dbUpdates.type_id = updates.typeId;
    if (updates.methodId !== undefined) dbUpdates.method_id = updates.methodId;
    if (updates.plantedDate !== undefined) dbUpdates.planted_date = updates.plantedDate;
    if (updates.notes !== undefined) dbUpdates.notes = updates.notes;
    if (updates.photoUri !== undefined) dbUpdates.photo_uri = updates.photoUri;
    if (updates.conditions !== undefined) dbUpdates.conditions = updates.conditions;
    if (updates.status !== undefined) dbUpdates.status = updates.status;

    const { error } = await supabase
      .from('plants')
      .update(dbUpdates)
      .eq('id', id);

    if (error) {
      console.error('Error updating plant in Supabase:', error);
      throw error;
    }

    setPlants(plants.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deletePlant = async (id: string) => {
    const { error } = await supabase
      .from('plants')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting plant from Supabase:', error);
      throw error;
    }

    setPlants(plants.filter(p => p.id !== id));
  };

  const addCondition = async (plantId: string, conditionData: Omit<PlantCondition, 'id' | 'date'>) => {
    const plant = getPlant(plantId);
    if (!plant) return;

    const newCondition: PlantCondition = {
      ...conditionData,
      id: generateId(),
      date: new Date().toISOString(),
    };

    const newStatus = conditionData.aiAnalysis
      ? (conditionData.leafColor === 'green' || conditionData.leafColor === 'light_green'
        ? 'normal'
        : conditionData.leafColor === 'brown' || conditionData.leafColor === 'black_spots'
          ? 'critical'
          : 'warning') as Plant['status']
      : plant.status;

    const updatedConditions = [...plant.conditions, newCondition];

    // Update to Supabase
    const { error } = await supabase
      .from('plants')
      .update({
        conditions: updatedConditions,
        status: newStatus
      })
      .eq('id', plantId);

    if (error) {
      console.error('Error adding condition to Supabase:', error);
      throw error;
    }

    setPlants(plants.map(p => {
      if (p.id === plantId) {
        return {
          ...p,
          conditions: updatedConditions,
          status: newStatus,
        };
      }
      return p;
    }));
  };

  const getPlant = (id: string) => {
    return plants.find(p => p.id === id);
  };

  const toggleReminder = async (reminderId: string) => {
    let updated: string[];
    if (completedReminders.includes(reminderId)) {
      updated = completedReminders.filter(r => r !== reminderId);
    } else {
      updated = [...completedReminders, reminderId];
    }
    setCompletedReminders(updated);
    try {
      await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(updated));
    } catch (e) {
      // Ignore
    }
  };

  return (
    <PlantContext.Provider value={{
      plants,
      loading,
      addPlant,
      updatePlant,
      deletePlant,
      addCondition,
      getPlant,
      completedReminders,
      toggleReminder,
    }}>
      {children}
    </PlantContext.Provider>
  );
}

export function usePlants() {
  const context = useContext(PlantContext);
  if (context === undefined) {
    throw new Error('usePlants must be used within a PlantProvider');
  }
  return context;
}
