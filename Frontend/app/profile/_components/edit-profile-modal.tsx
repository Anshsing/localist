// @ts-nocheck
import { RoleBaseThemeColor, useThemeColors } from '@/components/color/theme-color';
import { ThemedText } from '@/components/ThemedText';
import InputText from '@/components/ui/InputText';
import { useUpdateUser } from '@/libs/mutations/user-mutation';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Platform, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';

type Props = {
  visible: boolean;
  onClose: () => void;
  initial?: { name?: string; email?: string; mobile?: string, id?: string };
};

const EditProfileModal: React.FC<Props> = ({ visible, onClose, initial }) => {
  const [name, setName] = useState(initial?.name ?? '');
  const [email, setEmail] = useState(initial?.email ?? '');
  const [mobile] = useState(initial?.mobile ?? '');

  const mutation = useUpdateUser();
  // access mutate and state (project has // @ts-nocheck so we keep safe casts)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mutateAsync = (mutation as any).mutateAsync?.bind(mutation) ?? (async (p: any) => {});
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const isLoading = (mutation as any).isPending ?? false;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const isError = (mutation as any).isError ?? false;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const serverError = (mutation as any).error?.response?.data?.error ?? (mutation as any).error?.message ?? null;

//   console.log({isLoading})

  const [formErrors, setFormErrors] = useState<{ name?: string; email?: string; mobile?: string; server?: string } | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setName(initial?.name ?? '');
      setEmail(initial?.email ?? '');
      setSuccessMsg(null);
      setFormErrors(null);
    }
  }, [visible, initial]);

  const validate = () => {
    const errors: { name?: string; email?: string } = {};
    if (!name || name.trim().length < 2) errors.name = 'Please enter your name (min 2 chars)';
    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!email || !emailRegex.test(email)) errors.email = 'Please enter a valid email';
    return errors;
  };

  const onSave = async () => {
    const errors = validate();
    if (Object.keys(errors).length) {
      setFormErrors(errors);
      return;
    }

    setFormErrors(null);
    try {
      await mutateAsync({
        userId: initial?.id,
        name: name.trim(),
        email: email.trim(),
        mobile: mobile,
      });

      setSuccessMsg('Profile saved');
      // close after brief delay so user sees success
      setTimeout(() => {
        setSuccessMsg(null);
        onClose();
      }, 700);
    } catch (e) {
      // show server error inline if available
      setFormErrors({ server: serverError || 'Failed to update profile' });
    }
  };

  const { bg, card, card2 } = useThemeColors();

  const primaryColor = RoleBaseThemeColor('primary') || '#0a7ea4';

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={tw`flex-1 justify-end ${Platform.OS === 'ios' ? '' : ''} bg-black/60`}> 
        <View style={tw`${card2} rounded-t-2xl gap-2 p-4`}> 
          <ThemedText type="title" style={tw`mb-4`}>Edit Profile</ThemedText>

          <InputText label="Name" value={name} onChangeText={setName} placeholder="Full name" editable={!isLoading} errMsg={formErrors?.name} />
          <InputText label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" editable={!isLoading} errMsg={formErrors?.email} />
          {/* mobile is not editable here (optional) */}

          {formErrors?.server && (
            <ThemedText style={tw`text-red-500 text-sm mt-2`}>{formErrors.server}</ThemedText>
          )}

          {isError && serverError && (
            <ThemedText style={tw`text-red-500 text-sm mt-2`}>{serverError}</ThemedText>
          )}

          {successMsg && (
            <ThemedText style={tw`text-green-500 text-sm mt-2`}>{successMsg}</ThemedText>
          )}

          <View style={tw`flex-row justify-end mt-4`}> 
            <TouchableOpacity onPress={onClose} style={tw`px-4 py-2 mr-2`} disabled={isLoading}> 
              <ThemedText>Cancel</ThemedText>
            </TouchableOpacity>

            <TouchableOpacity onPress={onSave} style={[tw`px-4 py-2 rounded`, { backgroundColor: primaryColor }]} disabled={isLoading}>
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <ThemedText type="defaultSemiBold" style={tw`text-white`}>Save</ThemedText>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default EditProfileModal;
