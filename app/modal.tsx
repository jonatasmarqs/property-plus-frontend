import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { PropertyForm } from '../components/properties/PropertyForm';
import { usePropertiesStore } from '../store/usePropertiesStore';

export default function ModalScreen() {
  const router = useRouter();
  const { createProperty } = usePropertiesStore();

  const handleSubmit = async (data: any) => {
    try {
      await createProperty(data);
      Alert.alert('Success', 'Property created successfully');
      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to create property');
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      <PropertyForm onSubmit={handleSubmit} onCancel={handleCancel} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

