import MainPageProvider from '@/components/providers/main-page-provider'
import { ThemedText } from '@/components/ThemedText'
import React, { useState } from 'react'
import { View } from 'react-native'
import tw from 'twrnc'
import BlockUserModal from './_components/block-user-modal'
import SearchBar from './_components/search-bar'
import UserList from './_components/user-list'

const sampleUsers = [
  { id: '00001', name: 'User 1' },
  { id: '00002', name: 'User 2' },
  { id: '00003', name: 'User 3' },
];

const Index = () => {
  const [query, setQuery] = useState('')
  const [blockingUser, setBlockingUser] = useState<{ id: string; name: string } | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  const filtered = sampleUsers.filter(u => u.name.toLowerCase().includes(query.toLowerCase()) || u.id.includes(query))

  const onBlockUser = (id: string) => {
    const u = sampleUsers.find(s => s.id === id)
    setBlockingUser(u ? { id: u.id, name: u.name } : { id, name: 'User' })
    setModalOpen(true)
  }

  const onBlockReservation = (id: string) => {
    console.log('Block reservation for', id)
  }

  return (
    <MainPageProvider>
      <ThemedText type="title" style={tw`my-4`}>User Management</ThemedText>

      <SearchBar value={query} onChange={setQuery} />

      <View style={tw`mb-2 flex flex-row justify-center`}>
        <View style={tw`mt-4 w-[95%]`}>
            <UserList data={filtered} onBlockUser={onBlockUser} onBlockReservation={onBlockReservation} />
        </View>
      </View>

      <BlockUserModal
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
        user={blockingUser}
        onConfirm={(payload) => {
          console.log('Block confirmed', payload)
          setModalOpen(false)
        }}
      />
    </MainPageProvider>
  )
}

export default Index