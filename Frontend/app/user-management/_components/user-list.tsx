import React from 'react';
import { FlatList } from 'react-native';
import UserCard from './user-card';

type User = { id: string; name: string; avatar?: string };

const UserList: React.FC<{ data: User[]; onBlockUser?: (id: string) => void; onBlockReservation?: (id: string) => void; }> = ({ data, onBlockUser, onBlockReservation }) => {
  return (
    <FlatList
      data={data}
      keyExtractor={(i) => i.id}
      renderItem={({ item }) => (
        <UserCard
          name={item.name}
          uid={item.id}
          avatar={item.avatar}
          onBlockUser={() => onBlockUser?.(item.id)}
          onBlockReservation={() => onBlockReservation?.(item.id)}
        />
      )}
    />
  );
};

export default UserList;
