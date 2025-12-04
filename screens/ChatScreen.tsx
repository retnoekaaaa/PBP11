import React, { useEffect, useLayoutEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  messagesCollection,
  auth,
  signOut,
} from "../firebase";

import { launchImageLibrary } from "react-native-image-picker";

type MessageType = {
  id: string;
  text?: string;
  image?: string;
  user: string;
  createdAt: any;
};

function ChatScreen({ navigation }: any) {
  const userEmail = auth.currentUser?.email || "Unknown";
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<MessageType[]>([]);

  // ---------------- OFFLINE LOAD ----------------
  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem("chat_history");
      if (saved) setMessages(JSON.parse(saved));
    })();
  }, []);

  const saveToLocal = async (newMessages: MessageType[]) => {
    await AsyncStorage.setItem("chat_history", JSON.stringify(newMessages));
  };

  // ---------------- HEADER ----------------
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={() => signOut(auth)}>
          <Text style={{ color: "#007AFF", fontSize: 16 }}>Logout</Text>
        </TouchableOpacity>
      ),
      title: "Chat PBP Retno Eka",
    });
  }, []);

  // ---------------- FIRESTORE LISTENER ----------------
  useEffect(() => {
    const q = query(messagesCollection, orderBy("createdAt", "asc"));

    const unsub = onSnapshot(q, (snapshot) => {
      const list: MessageType[] = [];
      snapshot.forEach((doc) => {
        list.push({
          id: doc.id,
          ...(doc.data() as Omit<MessageType, "id">),
        });
      });

      setMessages(list);
      saveToLocal(list);
    });

    return () => unsub();
  }, []);

  // ---------------- SEND TEXT MESSAGE ----------------
  const sendMessage = async () => {
    if (!message.trim()) return;

    await addDoc(messagesCollection, {
      text: message,
      image: "",
      user: userEmail,
      createdAt: serverTimestamp(),
    });

    setMessage("");
  };

  // ---------------- SEND IMAGE ----------------
  const pickImage = () => {
    launchImageLibrary(
      { mediaType: "photo", quality: 0.7 },
      async (result) => {
        if (result.didCancel || !result.assets) return;

        const uri = result.assets[0].uri;
        if (!uri) return;

        await addDoc(messagesCollection, {
          text: "",
          image: uri,
          user: userEmail,
          createdAt: serverTimestamp(),
        });
      }
    );
  };

  // ---------------- RENDER CHAT BUBBLE ----------------
  const renderItem = ({ item }: { item: MessageType }) => {
    const isMe = item.user === userEmail;

    return (
      <View
        style={[
          styles.msgBox,
          isMe ? styles.myMsg : styles.otherMsg,
          isMe ? { alignSelf: "flex-end" } : { alignSelf: "flex-start" }
        ]}
      >
        {/* TEXT */}
        {item.text ? (
          <Text style={[styles.msgText, isMe ? styles.myText : styles.otherText]}>
            {item.text}
          </Text>
        ) : null}

        {/* IMAGE */}
        {item.image ? (
          <Image source={{ uri: item.image }} style={styles.chatImage} />
        ) : null}
      </View>
    );
  };

  // ---------------- UI ----------------
  return (
    <View style={styles.container}>
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 12 }}
      />

      <View style={styles.inputRow}>
        <TouchableOpacity style={styles.cameraButton} onPress={pickImage}>
          <Text style={{ fontSize: 22 }}>📷</Text>
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="iMessage…"
          value={message}
          onChangeText={setMessage}
        />

        <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
          <Text style={{ color: "#007AFF", fontSize: 16 }}>Send</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ---------------- STYLE ----------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white"
  },

  msgBox: {
    maxWidth: "80%",
    padding: 10,
    marginVertical: 5,
    borderRadius: 18,
  },

  myMsg: {
    backgroundColor: "#007AFF",
    borderTopRightRadius: 4,
  },

  otherMsg: {
    backgroundColor: "#E5E5EA",
    borderTopLeftRadius: 4,
  },

  msgText: {
    fontSize: 16,
    lineHeight: 22,
  },

  myText: {
    color: "white",
  },

  otherText: {
    color: "black",
  },

  chatImage: {
    width: 200,
    height: 200,
    borderRadius: 16,
    marginTop: 4,
  },

  inputRow: {
    flexDirection: "row",
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 20,
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: "#DDDDDD",
    backgroundColor: "white",
  },

  cameraButton: {
    marginRight: 10,
    marginLeft: 6,
  },

  input: {
    flex: 1,
    backgroundColor: "#F2F2F7",
    padding: 10,
    borderRadius: 16,
    fontSize: 16,
  },

  sendButton: {
    marginLeft: 8,
  }
});

export default ChatScreen;
