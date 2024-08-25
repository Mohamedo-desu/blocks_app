import { socket } from "@/socket";
import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
const _layout = () => {
  socket.connect();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack>
        <Stack.Screen
          name="index"
          options={{
            title: "Play Move Blocks Real Time",
            headerTitleAlign: "center",
            headerTitleStyle: {
              fontSize: 24,
              color: "white",
            },
            headerShadowVisible: false,
            headerStyle: {
              backgroundColor: "green",
            },
          }}
        />
      </Stack>
    </GestureHandlerRootView>
  );
};
export default _layout;
