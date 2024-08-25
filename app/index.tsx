import { socket } from "@/socket";
import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Easing,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

const BOX_SIZE = 100;
const CONTAINER_WIDTH = 360;
const CONTAINER_HEIGHT = 580;

function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

function usePanGesture(
  translationX: SharedValue<number>,
  translationY: SharedValue<number>,
  maxTranslateX: number,
  maxTranslateY: number,
  onUpdate: (data: { x: number; y: number }) => void
) {
  const prevTranslationX = useSharedValue(0);
  const prevTranslationY = useSharedValue(0);

  return Gesture.Pan()
    .minDistance(1)
    .onStart(() => {
      prevTranslationX.value = translationX.value;
      prevTranslationY.value = translationY.value;
    })
    .onUpdate((event) => {
      const newX = clamp(
        prevTranslationX.value + event.translationX,
        0,
        maxTranslateX
      );
      const newY = clamp(
        prevTranslationY.value + event.translationY,
        0,
        maxTranslateY
      );

      translationX.value = newX;
      translationY.value = newY;

      // Emit the update to the server
      onUpdate({ x: newX, y: newY });
    })
    .runOnJS(true); // Make sure to run the JS code on the JS thread
}

const Home: React.FC = () => {
  const redTranslationX = useSharedValue(0);
  const redTranslationY = useSharedValue(0);
  const blueTranslationX = useSharedValue(0);
  const blueTranslationY = useSharedValue(0);

  const emitUpdate = (box: "red" | "blue", data: { x: number; y: number }) => {
    socket.emit("update", { box, ...data });
  };

  const redPan = usePanGesture(
    redTranslationX,
    redTranslationY,
    CONTAINER_WIDTH - BOX_SIZE - 4,
    CONTAINER_HEIGHT - BOX_SIZE - 4,
    (data) => emitUpdate("red", data)
  );

  const bluePan = usePanGesture(
    blueTranslationX,
    blueTranslationY,
    CONTAINER_WIDTH - BOX_SIZE - 4,
    CONTAINER_HEIGHT - BOX_SIZE - 4,
    (data) => emitUpdate("blue", data)
  );

  const redAnimatedStyle = useAnimatedStyle(
    () => ({
      transform: [
        { translateX: redTranslationX.value },
        { translateY: redTranslationY.value },
      ],
    }),
    [redTranslationX, redTranslationY]
  );

  const blueAnimatedStyle = useAnimatedStyle(
    () => ({
      transform: [
        { translateX: blueTranslationX.value },
        { translateY: blueTranslationY.value },
      ],
    }),
    [blueTranslationX, blueTranslationY]
  );

  useEffect(() => {
    const handleInitialState = (data: any) => {
      redTranslationX.value = withTiming(data.redBox.x, {
        duration: 300,
        easing: Easing.linear,
      });
      redTranslationY.value = withTiming(data.redBox.y, {
        duration: 300,
        easing: Easing.linear,
      });
      blueTranslationX.value = withTiming(data.blueBox.x, {
        duration: 300,
        easing: Easing.linear,
      });
      blueTranslationY.value = withTiming(data.blueBox.y, {
        duration: 300,
        easing: Easing.linear,
      });
    };

    const handleUpdate = (data: any) => {
      if (data.box === "red") {
        redTranslationX.value = withTiming(data.x, {
          duration: 300,
          easing: Easing.linear,
        });
        redTranslationY.value = withTiming(data.y, {
          duration: 300,
          easing: Easing.linear,
        });
      } else if (data.box === "blue") {
        blueTranslationX.value = withTiming(data.x, {
          duration: 300,
          easing: Easing.linear,
        });
        blueTranslationY.value = withTiming(data.y, {
          duration: 300,
          easing: Easing.linear,
        });
      }
    };

    socket.on("initial_state", handleInitialState);
    socket.on("update", handleUpdate);

    return () => {
      socket.off("initial_state", handleInitialState);
      socket.off("update", handleUpdate);
    };
  }, [redTranslationX, redTranslationY, blueTranslationX, blueTranslationY]);

  return (
    <View style={styles.screen}>
      <View style={styles.container}>
        <GestureDetector gesture={redPan}>
          <Animated.View
            style={[
              styles.box,
              {
                backgroundColor: "red",
              },
              redAnimatedStyle,
            ]}
          />
        </GestureDetector>

        <GestureDetector gesture={bluePan}>
          <Animated.View
            style={[
              styles.box,
              {
                backgroundColor: "blue",
              },
              blueAnimatedStyle,
            ]}
          />
        </GestureDetector>
      </View>
      {/* <View style={styles.textContainer}>
        <Text style={styles.text}>
          Red Box: X: {Math.round(redTranslationX.value)}, Y:{" "}
          {Math.round(redTranslationY.value)}
        </Text>
        <Text style={styles.text}>
          Blue Box: X: {Math.round(blueTranslationX.value)}, Y:{" "}
          {Math.round(blueTranslationY.value)}
        </Text>
      </View> */}
    </View>
  );
};

export default Home;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    height: CONTAINER_HEIGHT,
    width: CONTAINER_WIDTH,
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "green",
    elevation: 5,
    borderRadius: 10,
  },
  box: {
    width: BOX_SIZE,
    height: BOX_SIZE,
    borderWidth: 2,
    position: "absolute",
    borderRadius: 8,
  },
  textContainer: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  text: {
    fontSize: 16,
    fontWeight: "bold",
  },
});
