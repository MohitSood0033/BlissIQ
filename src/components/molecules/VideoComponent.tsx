import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";
import Video from "react-native-video";
import Orientation from "react-native-orientation-locker";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import apiConfig from "@utils/apiConfig";

const BASE_URL = `${apiConfig.BASE_URL}/api`;

const VideoComponent = ({ videoId, videoKey, data }) => {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const { userData } = useSelector((state: RootState) => state.auth);
  const ytRef = useRef(null);
  const videoRef = useRef(null);

  // 🔹 Track orientation
  const [isLandscape, setIsLandscape] = useState(false);
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width);
  const [screenHeight, setScreenHeight] = useState(Dimensions.get("window").height);

  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setScreenWidth(window.width);
      setScreenHeight(window.height);
      setIsLandscape(window.width > window.height);
    });

    return () => {
      subscription?.remove();
    };
  }, []);

  // 🔹 Extract start time (default = 0)
  const [startTime, setStartTime] = useState(0);
  useEffect(() => {
    if (data?.ytData?.startTime) {
      setStartTime(parseInt(data.ytData.startTime, 10) || 0);
    }
  }, [data]);

  // 🔹 Fetch video URL
  useEffect(() => {
    if (videoKey && !videoId) {
      fetchVideoUrl(videoKey);
    }
  }, [videoKey]);

  const fetchVideoUrl = async (key: string) => {
    try {
      setLoading(true);
      const response = await fetch(`${BASE_URL}/getVideoUrl?Key=${key}`, {
        headers: {
          Authorization: `Bearer ${userData}`,
        },
      });

      if (!response.ok) throw new Error(`API Error: ${response.status}`);
      const resJson = await response.json();

      if (resJson.videoUrl) setVideoUrl(resJson.videoUrl);
      else setError("No video URL found in response");
    } catch (err) {
      setError("Failed to fetch video URL");
      console.error("API Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleYoutubeReady = () => {
    setIsReady(true);
    if (startTime > 0) ytRef.current?.seekTo(startTime, true);
  };

  // 🔹 Handle Fullscreen toggle
  const toggleFullscreen = () => {
    if (isLandscape) {
      Orientation.lockToPortrait();
    } else {
      Orientation.lockToLandscape();
    }
  };

  const videoHeight = isLandscape ? screenHeight : 220;

  // ---------------------- YOUTUBE VIDEO ----------------------
  if (videoId) {
    return (
      <View style={[styles.container, { height: videoHeight }]}>
        <YoutubePlayer
          ref={ytRef}
          height={videoHeight}
          play={playing}
          videoId={videoId}
          initialPlayerParams={{
            rel: 0,
            modestbranding: 1,
            start: startTime,
          }}
          onReady={handleYoutubeReady}
        />

        {/* Play button overlay */}
        {!playing && (
          <TouchableOpacity style={styles.playButtonOverlay} onPress={() => setPlaying(true)}>
            <Text style={styles.playButton}>▶</Text>
          </TouchableOpacity>
        )}

        {/* Fullscreen Button */}
        {/* <TouchableOpacity style={styles.fullscreenButton} onPress={toggleFullscreen}>
          <Text style={styles.fullscreenIcon}>⤢</Text>
        </TouchableOpacity> */}
      </View>
    );
  }

  // ---------------------- LOADING ----------------------
  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  // ---------------------- ERROR ----------------------
  if (error) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  // ---------------------- NON-YOUTUBE VIDEO ----------------------
  if (videoUrl) {
    return (
      <View style={[styles.container, { height: videoHeight }]}>
        <Video
          ref={videoRef}
          source={{ uri: videoUrl }}
          style={styles.video}
          controls
          resizeMode="contain"
          paused={!playing}
          onLoad={() => {
            if (startTime > 0 && videoRef.current) {
              setTimeout(() => {
                videoRef.current.seek(startTime);
              }, 500);
            }
          }}
        />

        {!playing && (
          <TouchableOpacity style={styles.playButtonOverlay} onPress={() => setPlaying(true)}>
            <Text style={styles.playButton}>▶</Text>
          </TouchableOpacity>
        )}

        {/* <TouchableOpacity style={styles.fullscreenButton} onPress={toggleFullscreen}>
          <Text style={styles.fullscreenIcon}>⤢</Text>
        </TouchableOpacity> */}

        {startTime > 0 && (
          <View style={styles.timeIndicatorContainer}>
            <Text style={styles.timeIndicator}>Starts at {formatTime(startTime)}</Text>
          </View>
        )}
      </View>
    );
  }

  // ---------------------- DEFAULT ----------------------
  return (
    <View style={[styles.container, styles.center]}>
      {/* <Text style={styles.errorText}>No video source provided</Text> */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    overflow: "hidden",
    // backgroundColor: "#f0f0f0",
    position: "relative",
  },
  video: {
    width: "100%",
    height: "100%",
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: "red",
    textAlign: "center",
  },
  timeIndicatorContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.7)",
    padding: 5,
  },
  timeIndicator: {
    textAlign: "center",
    color: "white",
    fontSize: 12,
  },
  playButtonOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  playButton: {
    fontSize: 50,
    color: "white",
    opacity: 0.8,
  },
  fullscreenButton: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 6,
    borderRadius: 4,
  },
  fullscreenIcon: {
    fontSize: 18,
    color: "white",
  },
});

export default VideoComponent;
