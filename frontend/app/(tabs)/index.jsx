import React, { useEffect, useState } from "react";
import useStore from "@/services/userService"; // Your Zustand or context store
import {
  Image,
  StyleSheet,
  FlatList,
  View,
  Text,
  TouchableOpacity,
} from "react-native";
import DistanceIcon from "@/assets/graphics/distance-icon.png";
import ParallaxScrollView from "@/components/ParallaxScrollView";
import DonationModal from "@/components/ui/Modals/DonationModal";
import DistanceModal from "@/components/ui/Modals/DistanceModal";
import { Colors } from "@/constants/colors";
import { FontSizes, Spacing } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import ProductCard from "@/components/ui/Cards/ProductCard";
import SearchInput from "@/components/ui/Forms/Inputs/SearchInput";
import { categories } from "@/utils/categories";
import Ionicons from "react-native-vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import socketService from "@/services/socketService";
import useChatStore from "@/services/chatService";

export default function CombinedScreen() {
  const [chats, setChats] = useState([]);
  const fetchOfferSpecificMatches = useStore(
    (state) => state.fetchOfferSpecificMatches
  );
  const fetchCurrentUser = useStore((state) => state.fetchCurrentUser);
  const fetchUserById = useStore((state) => state.fetchUserById);
  const fetchUserPreferredDistance = useStore(
    (state) => state.fetchUserPreferredDistance
  );
  const matches = useStore((state) => state.matches);
  const currentUser = useStore((state) => state.currentUser);
  const radius = useStore((state) => state.radius);
  const user = useStore((state) => state.user);

  const [sliderValue, setSliderValue] = useState(radius ?? 10);
  const [perfectMatchesData, setPerfectMatchesData] = useState({
    offer_specific_matches: {
      offers: [],
      hide: [],
      data: [],
    },
  });
  const [generalMatchesData, setGeneralMatchesData] = useState({
    general_preference_matches: {
      offers: [],
      hide: [],
      data: [],
    },
  });
  const [closestUsersData, setClosestUsersData] = useState({});
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [startSliderValue, setStartSliderValue] = useState(0);
  const [endSliderValue, setEndSliderValue] = useState(100);
  const [isDistanceModalVisible, setIsDistanceModalVisible] = useState(false);
  const fetchLastMessagesForUser = useChatStore(
    (state) => state.fetchLastMessagesForUser
  );

  const { fetchUnreadCount, incrementUnreadCount } = useChatStore();
  useEffect(() => {
    let isMounted = true;
    let storedUsername = null;

    const setupChats = async () => {
      try {
        const chatList = await fetchLastMessagesForUser();
        if (chatList && isMounted) {
          setChats(chatList);
          chatList.forEach((chat) => {
            socketService.joinRoom(chat.conversation_id);
          });
        }
      } catch (error) {
        console.error("Failed to fetch chats on socket connect:", error);
      }
    };

    async function initSocket() {
      storedUsername = await AsyncStorage.getItem("username");
      if (!storedUsername) return;

      socketService.initialize(storedUsername);
      await fetchUnreadCount();

      await setupChats();

      const onMessage = (newMessage) => {
        console.log(newMessage);
        if (newMessage.sender !== storedUsername) {
          incrementUnreadCount();
        }
      };

      socketService.off("message");
      socketService.on("message", onMessage);
    }

    initSocket();

    return () => {
      // Leave rooms before disconnecting
      chats.forEach((chat) => {
        socketService.leaveRoom(chat.conversation_id);
      });
      socketService.disconnect();
      isMounted = false;
    };
  }, []);

  // Load user and matches on mount or selectedCategories change
  // Hide logic
  const handleHide = (username, offerId, type) => {
    if (!username || !offerId) return;

    if (type === "perfect") {
      setPerfectMatchesData((prev) => ({
        offer_specific_matches: {
          ...prev.offer_specific_matches,
          data: prev.offer_specific_matches.data.map((offer) =>
            offer.offer_id === offerId ? { ...offer, hidden: true } : offer
          ),
        },
      }));
    } else if (type === "general") {
      setGeneralMatchesData((prev) => ({
        general_preference_matches: {
          ...prev.general_preference_matches,
          data: prev.general_preference_matches.data.map((offer) =>
            offer.offer_id === offerId ? { ...offer, hidden: true } : offer
          ),
        },
      }));
    }

    useStore
      .getState()
      .fetchHideMatch(username, offerId)
      .catch((err) => console.error("Error hiding match:", err));
  };

  // Initial load logic
  const loadUserAndFetchMatches = async () => {
    await fetchCurrentUser();
    const currentUser = useStore.getState().currentUser;
    await fetchUserById(currentUser);
    const user = useStore.getState().user;

    if (user?.area_type) {
      if (user.area_type === "urban") {
        setStartSliderValue(0);
        setEndSliderValue(24);
      } else if (user.area_type === "suburban") {
        setStartSliderValue(0);
        setEndSliderValue(40);
      } else if (user.area_type === "rural") {
        setStartSliderValue(0);
        setEndSliderValue(80);
      }
    }

    if (currentUser) {
      await fetchOfferSpecificMatches(currentUser);
      await fetchUserPreferredDistance();
      if (radius != 0) {
        setSliderValue(radius);
      }
    }

    const matches = useStore.getState().matches;
    const specificOffers = matches?.data?.offer_specific_matches?.offers || [];
    const specificData = matches?.data?.offer_specific_matches?.data || [];
    const specificHide = matches?.data?.offer_specific_matches?.hide || [];
    const closestUsers = matches?.data?.closest_users || [];
    setClosestUsersData(
      closestUsers.reduce((acc, { username, distance }) => {
        acc[username] = distance;
        return acc;
      }, {})
    );

    // Ensure all offers have `hidden: false`
    const offerSpecificWithHidden = specificData.map((offer) => ({
      ...offer,
      hidden: false,
    }));

    // Fetch enriched offer data for initial load
    const offerFetchPromises = specificOffers.map((id) =>
      useStore.getState().fetchOfferByIdRaw(id)
    );

    const results = await Promise.all(offerFetchPromises);

    const enrichedOffers = results
      .filter((res) => res?.offer)
      .map((res) => ({
        ...res.offer,
        username: res.username,
        offer_id: res.offer.offer_id.toString(),
        title: res.offer?.info?.title,
        img_url: res.offer?.info?.img_urls?.[0],
        hidden: false,
      }));

    setPerfectMatchesData({
      offer_specific_matches: {
        offers: specificOffers,
        hide: specificOffers.map(() => false),
        data: enrichedOffers,
      },
    });

    const generalOffers =
      matches?.data?.general_preference_matches?.offers || [];
    const generalHide = matches?.data?.general_preference_matches?.hide || [];

    const visibleOfferIds = specificOffers.filter(
      (id, index) => !specificHide[index]
    );
    const visibleGeneralOfferIds = generalOffers.filter(
      (id, index) => !generalHide[index]
    );

    if (visibleGeneralOfferIds.length > 0) {
      try {
        const offerFetchPromises = visibleGeneralOfferIds.map((id) =>
          useStore.getState().fetchOfferByIdRaw(id)
        );

        const results = await Promise.all(offerFetchPromises);

        const validOffers = results
          .filter((res) => res?.offer)
          .map((res) => ({
            ...res.offer,
            username: res.username,
            offer_id: res.offer.offer_id?.toString?.() || "",
            title: res.offer?.info?.title,
            img_url: res.offer?.info?.img_urls?.[0],
            distance: closestUsersData[res.username] || null,
          }));

        const filteredOffers =
          selectedCategories.length > 0
            ? validOffers.filter((offer) =>
                offer.categories?.some((category) =>
                  selectedCategories.includes(category)
                )
              )
            : validOffers;

        setGeneralMatchesData({
          general_preference_matches: {
            offers: visibleGeneralOfferIds,
            hide: visibleGeneralOfferIds.map(() => false),
            data: filteredOffers.map((offer) => ({
              ...offer,
              hidden: false,
            })),
          },
        });
      } catch (err) {
        console.error("Error fetching general batch offers:", err);
      }
    } else {
      setGeneralMatchesData({
        general_preference_matches: {
          offers: [],
          hide: [],
          data: [],
        },
      });
    }
  };

  // Initial load effect
  useEffect(() => {
    loadUserAndFetchMatches();
  }, [selectedCategories, isDistanceModalVisible, user?.longitude, user?.latitude]);

  const handleRefreshMatches = async (username, type) => {
    if (!username) {
      console.error("No username found for refreshing matches");
      return;
    }

    try {
      const result = await useStore.getState().refreshMatches(username);
      if (result?.message === "All the matches have been refreshed") {
        await fetchOfferSpecificMatches(username);
        const updatedMatches = useStore.getState().matches?.data;

        if (type === "perfect") {
          // Refresh Perfect Matches
          const specificOfferIds =
            updatedMatches?.offer_specific_matches?.offers || [];
          const specificResults = await Promise.all(
            specificOfferIds.map((id) =>
              useStore.getState().fetchOfferByIdRaw(id)
            )
          );
          const specificValidOffers = specificResults
            .filter((res) => res?.offer)
            .map((res) => ({
              ...res.offer,
              username: res.username,
              offer_id: res.offer.offer_id.toString(),
              title: res.offer?.info?.title,
              img_url: res.offer?.info?.img_urls?.[0],
              hidden: false,
            }));
          setPerfectMatchesData({
            offer_specific_matches: {
              offers: specificOfferIds,
              hide: specificOfferIds.map(() => false),
              data: specificValidOffers,
            },
          });
        } else if (type === "general") {
          // Refresh General Matches
          const generalOfferIds =
            updatedMatches?.general_preference_matches?.offers || [];
          const generalResults = await Promise.all(
            generalOfferIds.map((id) =>
              useStore.getState().fetchOfferByIdRaw(id)
            )
          );
          const generalValidOffers = generalResults
            .filter((res) => res?.offer)
            .map((res) => ({
              ...res.offer,
              username: res.username,
              offer_id: res.offer.offer_id?.toString?.() || "",
              title: res.offer?.info?.title,
              img_url: res.offer?.info?.img_urls?.[0],
              distance: closestUsersData[res.username] || null,
              hidden: false,
            }));
          setGeneralMatchesData({
            general_preference_matches: {
              offers: generalOfferIds,
              hide: generalOfferIds.map(() => false),
              data: generalValidOffers,
            },
          });
        }
      }
    } catch (error) {
      console.error("Error refreshing matches:", error);
    }
  };

  // Update slider value on distance modal close/open
  useEffect(() => {
    const fetchData = async () => {
      await fetchUserPreferredDistance();
      const user = useStore.getState().user;
      if (radius != 0) {
        setSliderValue(radius);
      }
    };
    fetchData();
  }, [isDistanceModalVisible]);

  return (
    <ParallaxScrollView headerBackgroundColor={{ light: "#A1CEDC" }}>
      <View
        style={{
          width: "100%",
          padding: 5,
          marginTop: 30,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 5,
            width: "100%",
            marginTop: 20,
          }}
        >
          <View style={{ flex: 1 }}>
            <SearchInput
              style={{ width: "100%" }}
              categories={categories}
              selectedCategories={selectedCategories}
              setSelectedCategories={setSelectedCategories}
              placeholder="Filter results by category"
              maxSelections={100}
            />
          </View>

          <TouchableOpacity
            onPress={() => setIsDistanceModalVisible(true)}
            style={{ marginLeft: 15 }}
          >
            <Image source={DistanceIcon} style={{ width: 30, height: 30 }} />
          </TouchableOpacity>
        </View>
      </View>

      <DistanceModal
        startSliderValue={startSliderValue}
        endSliderValue={endSliderValue}
        visible={isDistanceModalVisible}
        onClose={() => setIsDistanceModalVisible(false)}
        value={sliderValue}
        onValueChange={setSliderValue}
      />

      <DonationModal style={{ zIndex: 1000 }} />

      {/* {currentUser && (
        <View style={styles.userContainer}>
          {currentUser.profile_pic && (
            <Image
              source={{ uri: currentUser.profile_pic }}
              style={styles.profilePic}
            />
          )}
          <Text style={styles.userText}>{currentUser.name}</Text>
          <Text style={styles.userText}>{currentUser.age}</Text>
          <Text style={styles.userText}>{currentUser.email}</Text>
        </View>
      )} */}

      {/* PERFECT MATCHES */}
      <ThemedView style={styles.usersContainer}>
        <View style={styles.headerRow}>
          <ThemedText type="subtitle">Perfect Matches</ThemedText>
          <TouchableOpacity
            onPress={() => handleRefreshMatches(currentUser, "perfect")}
            style={styles.refreshButton}
          >
            {/* <Text style={styles.refreshButtonText}>Refresh Matches</Text> */}
            <Ionicons
              name="refresh"
              size={24}
              color="#000"
              style={styles.resumeIcon}
            />
          </TouchableOpacity>
        </View>

        {perfectMatchesData.offer_specific_matches.data.filter(
          (offer) =>
            !offer.hidden && closestUsersData[offer.username] <= sliderValue && !offer.is_donation && offer.status === "active"
        ).length === 0 ? (
          <Text style={styles.emptyText}>
            No matches right now.{"\n"}Maybe try adjusting your radius.
          </Text>
        ) : (
          <FlatList
            data={perfectMatchesData.offer_specific_matches.data.filter(
              (offer) =>
                !offer.hidden && closestUsersData[offer.username] <= sliderValue && !offer.is_donation && offer.status === "active"
            )}
            renderItem={({ item }) => (
              <View
                style={{ flexDirection: "row", gap: 10, alignItems: "center" }}
              >
                <ProductCard
                  user={item}
                  distance={closestUsersData[item.username]}
                  onHide={() =>
                    handleHide(currentUser, item.offer_id, "perfect")
                  }
                />
              </View>
            )}
            keyExtractor={(item, index) =>
              item.offer_id
                ? item.offer_id?.toString()
                : `fallback-${index}` ?? item.title
            }
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScroll}
            style={{ width: "120%" }}
          />
        )}
      </ThemedView>

      {/* GENERAL MATCHES */}
      <ThemedView style={styles.usersContainer}>
        <View style={styles.headerRow}>
          <ThemedText type="subtitle">General Matches</ThemedText>
          <TouchableOpacity
            onPress={() => handleRefreshMatches(currentUser, "general")}
            style={styles.refreshButton}
          >
            <Ionicons
              name="refresh"
              size={24}
              color="#000"
              style={styles.resumeIcon}
            />
          </TouchableOpacity>
        </View>

        {!generalMatchesData.general_preference_matches ||
        generalMatchesData.general_preference_matches.data.filter(
          (offer) => !offer.hidden && offer.distance <= sliderValue && !offer.is_donation && offer.status === "active"
        ).length === 0 ? (
          <Text style={styles.emptyText}>
            No general matches right now.{"\n"}Maybe try adjusting your radius.
          </Text>
        ) : (
          <FlatList
            data={generalMatchesData.general_preference_matches.data.filter(
              (offer) => !offer.hidden && offer.distance <= sliderValue && !offer.is_donation && offer.status === "active"
            )}
            renderItem={({ item }) => (
              <ProductCard
                user={item}
                distance={item.distance}
                onHide={() => handleHide(currentUser, item.offer_id, "general")}
              />
            )}
            keyExtractor={(item, index) =>
              item.offer_id
                ? item.offer_id?.toString()
                : `general-${index}` ?? item.title
            }
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScroll}
            style={{ width: "120%" }}
          />
        )}
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 0,
  },
  refreshButton: {
    backgroundColor: "white",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  refreshButtonText: {
    color: "blue",
    fontSize: 14,
    fontWeight: "regular",
  },
  horizontalScroll: {
    paddingVertical: Spacing.medium,
  },
  emptyText: {
    fontSize: FontSizes.body,
    color: Colors.textSecondary,
    textAlign: "left",
    paddingTop: Spacing.small,
    lineHeight: 20,
  },
  userContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  profilePic: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  userText: {
    fontSize: 16,
    fontWeight: "bold",
  },
});
