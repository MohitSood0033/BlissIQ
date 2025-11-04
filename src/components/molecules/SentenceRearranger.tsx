import SmartTextRenderer from "@components/atoms/SmartTextRendrer";
import fontFamily from "@constants/fontFamily";
import { moderateScale } from "@utils/scaling";
import React, { useState, useEffect, useImperativeHandle, forwardRef, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from "react-native";
import Sound from "react-native-sound";
import TTSSpeaker from "./TTSSpeaker";
import { useFocusEffect } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import apiConfig from "@utils/apiConfig";

const SentenceRearranger = forwardRef((props, ref) => {
  const { text, parts, heading, reArrangePart, onComplete, isAnswerCorrect, questionId, onSelect } =
    props;
  const ttsSpeakerRef = useRef(null);

  const [words, setWords] = useState<{ id: string; text: string }[]>([]);
  const [slots, setSlots] = useState([]);
  const [correctIndexes, setCorrectIndexes] = useState({});
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [completed, setCompleted] = useState(false);

  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;
  const BASE_URL = `${apiConfig.BASE_URL}/api`;

  const shuffleArray = (array) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  // Initialize words and slots
  const cleanedParts = reArrangePart.map((item) => item.trim());
  useEffect(() => {
    let isMounted = true;

    const initializeComponent = async () => {
      const initialWords = cleanedParts.map((word, index) => ({
        id: `${questionId}-${index}`,
        text: word,
      }));

      if (isMounted) {
        setWords(shuffleArray(initialWords));
        setSlots(new Array(parts.length).fill(null));
        setCorrectIndexes({});
        setCompleted(false);
        await fetchAnswer(); // Wait for answer fetch to complete
      }
    };

    initializeComponent();

    return () => {
      isMounted = false;
    };
  }, [questionId, parts, reArrangePart]); // Add all dependencies

  // Initialize sounds
  useEffect(() => {
    Sound.setCategory("Playback");
    correctSound = new Sound(require("../../assets/Sound/correct.mp3"), (error) => {
      if (error) console.log("Failed to load correct.mp3", error);
    });
    wrongSound = new Sound(require("../../assets/Sound/wrong.mp3"), (error) => {
      if (error) console.log("Failed to load wrong.mp3", error);
    });

    return () => {
      correctSound?.release();
      wrongSound?.release();
    };
  }, []);

  const fetchAnswer = async () => {
    try {
      setLoadingAnswer(true);

      // Create fresh initial state regardless of API response
      const initialWords = cleanedParts.map((word, index) => ({
        id: `${questionId}-${index}`,
        text: word,
      }));

      try {
        const response = await fetch(`${BASE_URL}/get-answer?key=${questionId}`, {
          method: "GET",
          headers: {
            authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        const answer = result?.answer;
        console.log("Fetched answer:", answer);

        if (!answer) {
          // If no answer from API, just initialize with empty state
          setWords(shuffleArray(initialWords));
          setSlots(new Array(parts.length).fill(null));
          setCorrectIndexes({});
          setCompleted(false);
          setLoadingAnswer(false);
          return;
        }

        const cleanedAnswer = answer.replace(/^"|"$/g, "").trim();
        console.log("Cleaned answer:", cleanedAnswer);

        if (cleanedAnswer.toLowerCase() === "completed") {
          // Handle completed state
          const newSlots = new Array(parts.length).fill(null);
          const newCorrectIndexes = {};
          const usedWords = new Set();

          parts.forEach((part, index) => {
            if (cleanedParts.includes(part.trim())) {
              const correctWord = initialWords.find(
                (w) => w.text.trim().toLowerCase() === part.trim().toLowerCase(),
              );
              if (correctWord) {
                newSlots[index] = correctWord;
                usedWords.add(correctWord.id);
              }
              newCorrectIndexes[index] = true;
            }
          });

          setWords(initialWords.filter((w) => !usedWords.has(w.id)));
          setSlots(newSlots);
          setCorrectIndexes(newCorrectIndexes);
          setCompleted(true);

          if (onComplete) {
            onComplete();
          }
        } else {
          // Try to match the saved answer with our parts
          const newSlots = new Array(parts.length).fill(null);
          const newCorrectIndexes = {};
          const usedWords = new Set();

          // Split the answer into words for comparison
          const answerWords = cleanedAnswer.split(/\s+/);

          // For each slot, check if we have a matching word in the answer
          parts.forEach((part, index) => {
            const normalizedPart = part.trim();

            // Check if this part should be rearranged
            if (cleanedParts.includes(normalizedPart)) {
              // Find the position of this part in the answer
              const answerPosition = answerWords.findIndex(
                (word) => word.toLowerCase() === normalizedPart.toLowerCase(),
              );

              if (answerPosition !== -1) {
                const correctWord = initialWords.find(
                  (w) => w.text.toLowerCase() === normalizedPart.toLowerCase(),
                );

                if (correctWord && !usedWords.has(correctWord.id)) {
                  newSlots[index] = correctWord;
                  usedWords.add(correctWord.id);
                  newCorrectIndexes[index] = true;
                }
              }
            }
          });

          setWords(initialWords.filter((w) => !usedWords.has(w.id)));
          setSlots(newSlots);
          setCorrectIndexes(newCorrectIndexes);

          // If all rearrangeable parts are filled, consider it completed
          const allRearrangedFilled = parts.every(
            (part, index) => !cleanedParts.includes(part.trim()) || newSlots[index] !== null,
          );

          if (allRearrangedFilled) {
            setCompleted(true);
            if (onComplete) {
              onComplete();
            }
          }
        }
      } catch (apiError) {
        console.error("API fetch failed, initializing with default state:", apiError);
        // Initialize with default state if API fails
        setWords(shuffleArray(initialWords));
        setSlots(new Array(parts.length).fill(null));
        setCorrectIndexes({});
        setCompleted(false);
      }
    } catch (err) {
      console.error("Unexpected error in fetchAnswer:", err);
      // Ensure we always set loading to false
      setWords(
        shuffleArray(
          cleanedParts.map((word, index) => ({
            id: `${questionId}-${index}`,
            text: word,
          })),
        ),
      );
      setSlots(new Array(parts.length).fill(null));
      setCorrectIndexes({});
      setCompleted(false);
    } finally {
      setLoadingAnswer(false);
    }
  };

  // Helper function to normalize text for comparison
  const normalizeText = (text) => {
    return text
      .trim()
      .toLowerCase()
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
      .replace(/\s+/g, " "); // Normalize multiple spaces to single space
  };
  // Expose methods to parent
  useImperativeHandle(ref, () => ({
    getSelectedAnswer: () => {
      // Return the complete sentence by joining all slot texts with spaces
      const sentence = slots
        .map((slot) => slot?.text || "")
        .join(" ")
        .trim();
      return sentence ? [sentence] : []; // Return as array to match expected format
    },
    hasSelectedAnswer: () => {
      // Return true if at least one slot is filled
      return slots.some((slot) => slot !== null);
    },
    validateAnswer: () => {
      const rearrangeIndexes = [];
      parts.forEach((part, index) => {
        if (cleanedParts.includes(part.trim())) {
          rearrangeIndexes.push(index);
        }
      });

      let isCorrect = true;
      const newCorrectIndexes = {};

      rearrangeIndexes.forEach((correctSlotIndex) => {
        // Use normalizeText for comparison
        const userAnswer = slots[correctSlotIndex]?.text
          ? normalizeText(slots[correctSlotIndex].text)
          : "";
        const correctAnswer = normalizeText(parts[correctSlotIndex]);
        const isSlotCorrect = userAnswer === correctAnswer;

        newCorrectIndexes[correctSlotIndex] = isSlotCorrect;
        if (!isSlotCorrect) isCorrect = false;
      });

      playSound(isCorrect);

      if (isCorrect) {
        setCompleted(true);
        // Mark all correct slots as completed
        const newSlots = [...slots];
        rearrangeIndexes.forEach((index) => {
          if (!newSlots[index]) {
            const correctWord = words.find(
              (w) => normalizeText(w.text) === normalizeText(parts[index]),
            );
            if (correctWord) {
              newSlots[index] = correctWord;
            }
          }
        });
        setSlots(newSlots);

        // Remove all words since the answer is complete
        setWords([]);

        if (onComplete) {
          onComplete();
        }
      }

      setCorrectIndexes(newCorrectIndexes);
      return isCorrect;
    },
    resetOptions: () => {
      setWords(
        shuffleArray(
          reArrangePart.map((word, index) => ({
            id: index.toString(),
            text: word,
          })),
        ),
      );
      setSlots(new Array(parts.length).fill(null));
      setCorrectIndexes({});
      setCompleted(false);
    },
    markAsCompleted: () => {
      // Force mark as completed (for teacher mode or similar)
      const newSlots = [...slots];
      const newCorrectIndexes = {};
      const usedWords = new Set();

      parts.forEach((part, index) => {
        if (cleanedParts.includes(part.trim())) {
          const correctWord = words.find(
            (w) => w.text.trim().toLowerCase() === part.trim().toLowerCase(),
          );

          if (correctWord) {
            newSlots[index] = correctWord;
            usedWords.add(correctWord.id);
          }
          newCorrectIndexes[index] = true;
        }
      });

      setSlots(newSlots);
      setCorrectIndexes(newCorrectIndexes);
      setCompleted(true);
      setWords((prevWords) => prevWords.filter((w) => !usedWords.has(w.id)));

      if (onComplete) {
        onComplete();
      }
    },
  }));

  // Handle external validation
  useEffect(() => {
    if (isAnswerCorrect === undefined) {
      // Reset component when answer correctness is undefined
      setWords(
        shuffleArray(
          cleanedParts.map((word, index) => ({
            id: `${questionId}-${index}`,
            text: word,
          })),
        ),
      );
      setSlots(new Array(parts.length).fill(null));
      setCorrectIndexes({});
      setCompleted(false);
    } else if (isAnswerCorrect !== undefined) {
      // Handle answer validation
      playSound(isAnswerCorrect);
      const newCorrectIndexes = {};

      parts.forEach((part, index) => {
        if (reArrangePart.includes(part)) {
          newCorrectIndexes[index] = isAnswerCorrect ? true : slots[index]?.text === part;
        }
      });

      setCorrectIndexes(newCorrectIndexes);

      if (isAnswerCorrect) {
        setCompleted(true);
        if (onComplete) {
          onComplete();
        }
      }
    }
  }, [isAnswerCorrect]);

  const playSound = (isCorrect) => {
    if (isCorrect) {
      correctSound?.stop(() => correctSound?.play());
    } else {
      wrongSound?.stop(() => wrongSound?.play());
    }
  };

  const placeWord = (index, word) => {
    if (!slots[index]) {
      const newSlots = [...slots];
      newSlots[index] = word;
      setSlots(newSlots);

      // Remove only the specific word instance by ID
      const remainingWords = words.filter((w) => w.id !== word.id);
      setWords(shuffleArray(remainingWords));
      if (onSelect) {
        onSelect();
      }
    }
  };

  const removeWord = (index) => {
    if (completed) return; // Don't allow removal in completed state

    const newSlots = [...slots];
    const wordToReturn = newSlots[index];
    if (wordToReturn) {
      // Add the word back and reshuffle all words
      const updatedWords = shuffleArray([...words, wordToReturn]);
      setWords(updatedWords);

      newSlots[index] = null;
      setSlots(newSlots);

      setCorrectIndexes((prev) => {
        const newIndexes = { ...prev };
        delete newIndexes[index];
        return newIndexes;
      });
    }
  };

  const stripHtml = (html) => {
    return html
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .replace(/&nbsp;/g, " ")
      .trim();
  };

  useFocusEffect(
    React.useCallback(() => {
      return () => {
        if (ttsSpeakerRef.current) {
          ttsSpeakerRef.current.stop();
        }
      };
    }, []),
  );

  if (loadingAnswer) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4FAAFD" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text
        style={{
          fontFamily: fontFamily.bold,
          fontSize: 18,
          color: "#3B86FE",
          marginVertical: 8,
          alignSelf: "flex-start",
        }}
      >
        Rearrange the Following
      </Text>
      {loadingAnswer ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4FAAFD" />
        </View>
      ) : (
        <>
          {heading && (
            <TTSSpeaker
              text={stripHtml(heading)}
              style={{ width: "100%" }}
              autoSpeak={false}
              speakOnPress={true}
              ref={ttsSpeakerRef}
            >
              <SmartTextRenderer
                content={heading}
                textStyle={{ fontFamily: fontFamily.regular, fontSize: 16 }}
              />
            </TTSSpeaker>
          )}

          <View style={styles.slotsContainer}>
            {slots.map((word, index) => {
              const shouldBeRearranged = reArrangePart.includes(parts[index]);

              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.slot,
                    word
                      ? isAnswerCorrect !== undefined && correctIndexes[index] !== undefined
                        ? correctIndexes[index]
                          ? styles.correctSlot
                          : styles.wrongSlot
                        : completed || (isAnswerCorrect === true && shouldBeRearranged) // Added this condition
                          ? styles.correctSlot
                          : styles.selectedSlot
                      : styles.emptySlot,
                    !word && shouldBeRearranged && (isAnswerCorrect === false || completed)
                      ? styles.wrongSlot
                      : null,
                  ]}
                  onPress={() => removeWord(index)}
                  disabled={isAnswerCorrect !== undefined || completed}
                >
                  <Text style={styles.slotText}>
                    {word ? word.text : completed && shouldBeRearranged ? parts[index] : "____"}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {!completed && (
            <View style={styles.wordsContainer}>
              {words.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.wordBox}
                  onPress={() => {
                    const firstEmptySlotIndex = slots.findIndex(
                      (slot) => slot === null && reArrangePart.includes(parts[slots.indexOf(slot)]),
                    );
                    if (firstEmptySlotIndex !== -1) {
                      placeWord(firstEmptySlotIndex, item);
                    }
                  }}
                  disabled={isAnswerCorrect !== undefined || completed}
                >
                  <Text style={styles.wordText}>{item.text}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF",
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: moderateScale(24),
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 30,
    color: "#303C58",
    fontFamily: fontFamily.bold,
  },
  slotsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    rowGap: 12,
    columnGap: 8,
    marginBottom: 20,
    width: "100%",
  },
  slot: {
    minWidth: 70,
    paddingHorizontal: 12,
    paddingVertical: 10,
    height: "auto",
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 6,
  },
  selectedSlot: {
    backgroundColor: "#E6F2FF",
    borderColor: "#007BFF",
    borderWidth: 2,
  },
  emptySlot: {
    backgroundColor: "#E9EBED",
  },
  correctSlot: {
    borderColor: "#78D632",
    backgroundColor: "#D7F5C2",
    borderWidth: 2,
  },
  wrongSlot: {
    borderColor: "#EA5953",
    backgroundColor: "#FFF5F5",
    borderWidth: 2,
  },
  slotText: {
    fontSize: 16,
    color: "#333",
  },
  wordsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 40,
  },
  wordBox: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#E9EBED",
    paddingVertical: 12,
    borderRadius: 16,
    margin: 6,
    paddingHorizontal: 20,
  },
  wordText: {
    color: "#303C58",
    fontSize: 16,
    fontWeight: "400",
    fontFamily: fontFamily.regular,
  },
});

export default SentenceRearranger;
