import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';
import React from 'react';
import { View } from 'react-native';
import tw from 'twrnc';

type Props = {
    username: string;
    email?: string;
    role?: string;
    totalOrders?: number;
    mobile?: string;
    mobileVerified?: boolean;
    emailVerified?: boolean;
};

// create a component with color base to show verifyed or not
const IsVerified: React.FC<{ verified: boolean }> = ({ verified }) => {
    const color = verified ? 'green' : 'red';
    return (
        <ThemedText style={tw`text-${color}-500 font-semibold text-xs`}>
            {verified ? 'Verified' : 'Not Verified'}
        </ThemedText>
    );
}

const ProfileDetails: React.FC<Props> = ({ username, email, role, mobile, totalOrders = 0, mobileVerified, emailVerified }) => {
  const bg = useThemeColor({}, 'background');

    return (
        <>
            <View style={[{ backgroundColor: bg }, tw`py-2`]}>
                <ThemedText type="title" style={tw`mb-1`}> 
                    {username}
                </ThemedText>

                <ThemedText type="defaultSemiBold" style={tw`mb-1`}> 
                    {role ?? 'Customer'} 
                    {/* • {totalOrders} orders */}
                </ThemedText>

                {mobile ? (
                    <ThemedText type="default" style={tw`opacity-90`}>
                        {mobile}
                        {mobileVerified !== undefined ? (
                            <ThemedText> • <IsVerified verified={mobileVerified} /></ThemedText>
                        ) : null}
                    </ThemedText>
                ) : null}

                {email ? (
                    <ThemedText type="default" style={tw`opacity-90`}>
                        {email}
                        {emailVerified !== undefined ? (
                            <ThemedText> • <IsVerified verified={emailVerified} /></ThemedText>
                        ) : null}
                    </ThemedText>
                ) : null}
            </View>
        </>
    );
};

export default ProfileDetails;