// @ts-nocheck
import api from '@/components/api/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ToastAndroid } from 'react-native';

export const useUpdateUser = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { name?: string; email?: string; mobile?: string }) => {
      // Assumption: server accepts PATCH /user/update to update current user
      const res = await api.post('/user/update-profile', payload);
      return res.data;
    },
    onSuccess: (data) => {
      ToastAndroid.show('Profile updated', ToastAndroid.SHORT);
      qc.invalidateQueries(['use-me']);
    },
    onError: (error) => {
      ToastAndroid.show(error?.response?.data?.error || 'Update failed', ToastAndroid.LONG);
    },
  });
};
