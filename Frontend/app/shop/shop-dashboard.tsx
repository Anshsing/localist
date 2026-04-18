import DashHeader from '@/components/dashboard/dash-header';
import MainPageProvider from '@/components/providers/main-page-provider';
import React, { useCallback } from 'react';
import {
   Alert,
   RefreshControl,
   SafeAreaView,
   ScrollView,
   Text,
   View
} from 'react-native';
import tw from 'twrnc';
import { ThemeColors, useThemeColors } from '../../components/color/theme-color';
import ReservationItem from '../../components/dashboard/reservation-item';
import SectionHeader from '../../components/dashboard/section-header';
import StatCard from '../../components/dashboard/stat-card';
import TrendingCard from '../../components/dashboard/trending-card';
import { useDashboardData } from '../../hooks/useDashboardData';

const ShopDashboard: React.FC = () => {
  const { data, loading, error, actions } = useDashboardData();
  const { bg, text, card, card2 } = useThemeColors();

  // Handle refresh
  const onRefresh = useCallback(async () => {
    try {
      await actions.refresh();
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh data');
    }
  }, [actions.refresh]);

  // Event handlers
  const handleStatPress = useCallback((statType: string) => {
    Alert.alert('Statistics', `View detailed ${statType} analytics`);
  }, []);

  const handleTrendingPress = useCallback((item: any) => {
    Alert.alert('Trending', `View trending item: ${item.title}`);
  }, []);

  const handleReservationPress = useCallback((reservation: any) => {
    Alert.alert(
      'Reservation Details',
      `Customer: ${reservation.customerName}\nTime: ${reservation.time}`,
      [
        { text: 'Cancel Reservation', style: 'destructive', onPress: () => actions.removeReservation(reservation.id) },
        { text: 'Mark as Confirmed', onPress: () => actions.updateReservationStatus(reservation.id, 'confirmed') },
        { text: 'Close', style: 'cancel' }
      ]
    );
  }, [actions.removeReservation, actions.updateReservationStatus]);

  const getStatusColor = useCallback((status: string) => {
    switch (status.toUpperCase()) {
      case 'OPEN':
        return ThemeColors.primary2;
      case 'CLOSED':
        return ThemeColors.danger;
      case 'BUSY':
        return ThemeColors.warning;
      default:
        return ThemeColors.lighttxt;
    }
  }, []);

  if (error) {
    return (
      <SafeAreaView style={[tw`flex-1 justify-center items-center`, { backgroundColor: ThemeColors.bg }]}>
        <Text style={[tw`text-center text-base mb-4`, { color: ThemeColors.danger }]}>
          {error}
        </Text>
      </SafeAreaView>
    );
  }

   return (
      <MainPageProvider bgcolor={ThemeColors.bg}>
         <ScrollView
            style={tw`flex-1`}
            refreshControl={
               <RefreshControl
                  refreshing={loading}
                  onRefresh={onRefresh}
                  tintColor={ThemeColors.org}
                  colors={[ThemeColors.org]}
               />
            }
            showsVerticalScrollIndicator={false}
         >
            <DashHeader />
            {/* Header */}
            <View style={tw`mb-6`}>
               <Text style={[
                  tw`text-3xl font-extrabold mb-2 ${text}`,
               ]}>
                  Shop Dashboard
               </Text>
               
               <View style={tw`flex-row items-center`}>
                  <Text style={[tw`text-base ${text}`]}>{"Currently :"}</Text>
                  <Text style={[tw`text-base font-bold ml-2`, { color: getStatusColor(data.shopStatus) }]}>
                  {data.shopStatus}
                  </Text>
               </View>
            </View>

            {/* Statistics Cards */}
            <View style={tw`flex-row justify-between my-6`}>
               <StatCard
                  value={data.stats.impressions}
                  label="Impressions"
                  onPress={() => handleStatPress('impressions')}
               />
               <StatCard
                  value={data.stats.clicks}
                  label="Clicks"
                  onPress={() => handleStatPress('clicks')}
               />
               <StatCard
                  value={data.stats.reservations}
                  label="Reservations"
                  onPress={() => handleStatPress('reservations')}
               />
            </View>

            {/* Trending Section */}
            <View style={tw`mb-6`}>
               {data.trending.map((item) => (
                  <TrendingCard
                     key={item.id}
                     title={item.title}
                     image={item.image}
                     onPress={() => handleTrendingPress(item)}
                  />
               ))}
            </View>

            {/* Upcoming Reservations */}
            <View style={tw`mb-4 ${card} p-4`}>
               <SectionHeader 
                  title="Upcoming reservations"
                  subtitle={`${data.upcomingReservations.length} reservations today`}
               />
               
               {data.upcomingReservations.length > 0 ? (
                  data.upcomingReservations.map((reservation) => (
                  <ReservationItem
                     key={reservation.id}
                     customerName={reservation.customerName}
                     time={reservation.time}
                     onPress={() => handleReservationPress(reservation)}
                  />
                  ))
               ) : (
                  <View style={[tw`bg-gray-50 rounded-xl p-6 items-center justify-center ${card}`]}>

                  <Text style={[tw`text-base text-center ${text}`]}>
                     No upcoming reservations
                  </Text>
                  </View>
               )}
            </View>

            {/* Bottom spacing for better scroll experience */}
            <View style={tw`h-4`} />
         </ScrollView>
      </MainPageProvider>
   );
};

export default ShopDashboard;