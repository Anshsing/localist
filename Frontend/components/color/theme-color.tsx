import { useColorScheme } from "react-native";

export const ThemeColors = {
  bg: "#fff",
  org: "#fe4d07",
  primary: "#e1ff41",
  primary2: "#7bb00c",
  primary3: "#f47311",
  secondary: "#6A980A",
  card1: "#141414",
  card2: "#18181b",
  txt: "#ffff",
  lighttxt: "#b0b0b0",
  warning: "#fba802",
  danger: "#f31260",
  light: "#eeeeee",

  maroon: "#872341",
  darkBlue: "#537b34",
  //  darkBlue: '#09122C',
  lightMaroon: "#E17564",
  darkBrown: "#553c0a",
};

// roles=> Admin, Consumer, Super Admin, NC
  export const RoleBaseThemeColor = (role: any) => {
    if (!role) return null;
    switch (role) {
        case "primary": return "#4ab7b6";
        case "secondary": return "#fdaa5d";
        case 'danger': return '#ea7173'
        case 'text-primary': return '#14ab87'
        default: return null;
    }
  };


  // theme.ts

  export const useThemeColors = () => {
    const mode = useColorScheme();

    return {
      bg: mode === 'dark' ? 'bg-black' : 'bg-white',
      text: mode === 'dark' ? 'text-white' : 'text-gray-800',
      text2: mode === 'dark' ? 'text-gray-400' : 'text-gray-600',
      card : mode === 'dark' ? 'bg-gray-800' : 'bg-gray-100',
      card2: mode === 'dark' ? 'bg-gray-700' : 'bg-gray-100',
      border: mode === 'dark' ? 'border-gray-600' : 'border-gray-300',
    };
  };

  

export const ColorArr = [
  "#ff7b33", // Darker orange
  "#cc6c2d", // Muted orange-brown
  "#8b4513", // Saddle brown
  "#a05d33", // Deep chestnut
  "#553c0a", // Dark brown
  "#331f0d", // Coffee brown
  "#2b1b0e", // Dark walnut
  "#664229", // Burnt umber
  "#4d2f1a", // Sepia
  "#7f4a22", // Copper
];