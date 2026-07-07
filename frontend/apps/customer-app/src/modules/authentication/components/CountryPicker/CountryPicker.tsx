import React from 'react';
import { View, TouchableOpacity, Modal } from 'react-native';
import { Text } from '../../../../shared/ui';
import { useAuthStore } from '../../store/auth.store';
import { Country } from '../../types';
import { COUNTRIES } from '../../../../core/constants/country';

interface CountryPickerProps {
  visible: boolean;
  onClose: () => void;
}

export function CountryPicker({ visible, onClose }: CountryPickerProps) {
  const { setSelectedCountry } = useAuthStore();

  const handleSelect = (country: Country) => {
    setSelectedCountry(country);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View className="flex-1 bg-black/40 justify-end">
        <View className="bg-white rounded-t-2xl p-8 pb-16">
          <Text variant="heading3" className="mb-6">Select Country</Text>
          {COUNTRIES.map((c) => (
            <TouchableOpacity
              key={c.code}
              className="flex-row items-center gap-4 py-4 border-b border-b-[#F3F4F6]"
              onPress={() => handleSelect(c)}
            >
              <Text variant="heading2">{c.flag}</Text>
              <View className="flex-1">
                <Text variant="bodyLarge" weight="medium">{c.name}</Text>
                <Text variant="body" color="secondary">{c.dialCode}</Text>
              </View>
            </TouchableOpacity>
          ))}
          <TouchableOpacity className="mt-8 bg-ink p-4 rounded-lg items-center" onPress={onClose}>
            <Text variant="body" color="inverse" weight="semibold">Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
