import { ThemedText } from '@/components/ThemedText';
import { useThemeColors } from '@/components/color/theme-color';
import React, { useEffect, useState } from 'react';
import { FlatList, Modal, TextInput, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';

type Props = {
  visible: boolean;
  onClose: () => void;
  onConfirm: (payload: { userId: string; reason: string; remarks?: string }) => void;
  user?: { id: string; name: string } | null;
};

const REASONS = ['Bad behaviour', 'Spam', 'Multiple accounts', 'Other'];

const BlockUserModal: React.FC<Props> = ({ visible, onClose, onConfirm, user }) => {
  const { card2, border, text, bg, card } = useThemeColors();
  const [reason, setReason] = useState(REASONS[0]);
  const [remarks, setRemarks] = useState('');
  const [openReasons, setOpenReasons] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setReason(REASONS[0]);
      setRemarks('');
      setError(null);
      setOpenReasons(false);
    }
  }, [visible]);

  const submit = () => {
    if (!reason) {
      setError('Please select a reason');
      return;
    }
    setError(null);
    onConfirm({ userId: user?.id ?? '', reason, remarks });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={tw`flex-1 justify-end bg-black/50`}>
        <View style={[tw`p-4 rounded-t-2xl, ${card}`]}> 
          <ThemedText type="title" style={tw`mb-2`}>Block {user?.name ?? 'User'}</ThemedText>

          <ThemedText style={tw`mb-2`}>Reason</ThemedText>
          <TouchableOpacity onPress={() => setOpenReasons((v) => !v)} style={[tw`rounded-lg p-3 border`, tw`${border}`]}> 
            <ThemedText>{reason}</ThemedText>
          </TouchableOpacity>

          {openReasons && (
            <View style={tw`max-h-40 mt-2 mb-2 border rounded`}>
              <FlatList
                data={REASONS}
                keyExtractor={(i) => i}
                renderItem={({ item }) => (
                  <TouchableOpacity onPress={() => { setReason(item); setOpenReasons(false); }} style={tw`px-4 py-3`}> 
                    <ThemedText>{item}</ThemedText>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}

          <ThemedText style={tw`mt-2`}>Remarks</ThemedText>
          <TextInput
            value={remarks}
            onChangeText={setRemarks}
            placeholder="Add remarks (optional)"
            multiline
            style={tw`h-28 border ${border} placeholder:${text} rounded p-3 mt-2`}
          />

          {error ? <ThemedText style={tw`text-red-500 mt-2`}>{error}</ThemedText> : null}

          <View style={tw`flex-row justify-end mt-4`}> 
            <TouchableOpacity onPress={onClose} style={tw`px-4 py-2 mr-2`}>
              <ThemedText>Cancel</ThemedText>
            </TouchableOpacity>

            <TouchableOpacity onPress={submit} style={tw`px-4 py-2 bg-teal-400 rounded`}>
              <ThemedText type="defaultSemiBold" style={tw`text-white`}>Block User</ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default BlockUserModal;
