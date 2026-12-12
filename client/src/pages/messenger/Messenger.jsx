import "./messenger.css";
import Topbar from "../../components/topbar/Topbar";
import Conversation from "../../components/conversations/Conversation";
import Message from "../../components/message/Message";
import ChatOnline from "../../components/chatOnline/ChatOnline";
import { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import axios from "axios";
import { io } from "socket.io-client";
import { SOCKET_URL } from "../../serviceUrls";

export default function Messenger() {
  const [conversations, setConversations] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [arrivalMessage, setArrivalMessage] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [matches, setMatches] = useState([]);
  const [searchStatus, setSearchStatus] = useState("");
  const [opening, setOpening] = useState(false);
  const socket = useRef();
  const { user } = useContext(AuthContext);
  const scrollRef = useRef();

  useEffect(() => {
    socket.current = io(SOCKET_URL);
    socket.current.on("getMessage", (data) => {
      setArrivalMessage({
        sender: data.senderId,
        text: data.text,
        createdAt: Date.now(),
      });
    });
    return () => socket.current.disconnect();
  }, []);

  useEffect(() => {
    arrivalMessage &&
      currentChat?.members.includes(arrivalMessage.sender) &&
      setMessages((prev) => [...prev, arrivalMessage]);
  }, [arrivalMessage, currentChat]);

  useEffect(() => {
    const connection = socket.current;
    const register = () => connection.emit("addUser", user._id);
    connection.on("connect", register);
    if (connection.connected) register();
    const updateOnlineUsers = (users) => {
      setOnlineUsers(
        (user.followings ?? []).filter((f) => users.some((u) => u.userId === f))
      );
    };
    connection.on("getUsers", updateOnlineUsers);
    return () => {
      connection.off("connect", register);
      connection.off("getUsers", updateOnlineUsers);
    };
  }, [user]);

  useEffect(() => {
    const getConversations = async () => {
      try {
        const res = await axios.get("/conversations/" + user._id);
        setConversations((previous) => [
          ...res.data,
          ...previous.filter((entry) => !res.data.some((item) => item._id === entry._id)),
        ]);
      } catch (err) {
        console.log(err);
      }
    };
    getConversations();
  }, [user._id, arrivalMessage]);

  useEffect(() => {
    const query = search.trim();
    if (!query) return;
    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      try {
        const { data } = await axios.get("/users/search", {
          params: { q: query },
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        const results = data.filter((item) => item._id !== user._id);
        setMatches(results);
        setSearchStatus(results.length ? "" : "No matching users.");
      } catch {
        if (!controller.signal.aborted) setSearchStatus("Could not search users. Try again.");
      }
    }, 250);
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [search, user._id]);

  async function openConversation(receiverId) {
    setOpening(true);
    try {
      const { data } = await axios.post("/conversations", {
        senderId: user._id,
        receiverId,
      });
      setConversations((previous) =>
        previous.some((entry) => entry._id === data._id) ? previous : [...previous, data]
      );
      setCurrentChat(data);
      setSearch("");
      setMatches([]);
      setSearchStatus("");
    } catch {
      setSearchStatus("Could not open the conversation. Try again.");
    } finally {
      setOpening(false);
    }
  }

  useEffect(() => {
    if (!currentChat) return;
    const getMessages = async () => {
      try {
        const res = await axios.get("/messages/" + currentChat._id);
        setMessages(res.data);
      } catch (err) {
        console.log(err);
      }
    };
    getMessages();
  }, [currentChat]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const message = {
      sender: user._id,
      text: newMessage,
      conversationId: currentChat._id,
    };

    const receiverId = currentChat.members.find(
      (member) => member !== user._id
    );

    try {
      const res = await axios.post("/messages", message);
      socket.current.emit("sendMessage", {
        senderId: user._id,
        receiverId,
        text: res.data.text,
      });
      setMessages((previous) => [...previous, res.data]);
      setNewMessage("");
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <>
      <Topbar />
      <div className="messenger">
        <div className="chatMenu">
          <div className="chatMenuWrapper">
            <input
              aria-label="Search for friends"
              placeholder="Search for friends"
              className="chatMenuInput"
              maxLength={20}
              value={search}
              disabled={opening}
              onChange={(event) => {
                setSearch(event.target.value);
                setMatches([]);
                setSearchStatus(event.target.value.trim() ? "Searching..." : "");
              }}
            />
            {search.trim() && (
              <div aria-label="Matching users">
                {searchStatus && <p role="status">{searchStatus}</p>}
                {matches.map((match) => (
                  <button
                    className="chatSearchResult"
                    key={match._id}
                    type="button"
                    disabled={opening}
                    onClick={() => openConversation(match._id)}
                  >
                    {match.username}
                  </button>
                ))}
              </div>
            )}
            {conversations.map((c) => (
              <div key={c._id} onClick={() => setCurrentChat(c)}>
                <Conversation conversation={c} currentUser={user} />
              </div>
            ))}
          </div>
        </div>
        <div className="chatBox">
          <div className="chatBoxWrapper">
            {currentChat ? (
              <>
                <div className="chatBoxTop">
                  {messages.map((m) => (
                    <div ref={scrollRef}>
                      <Message message={m} own={m.sender === user._id} />
                    </div>
                  ))}
                </div>
                <div className="chatBoxBottom">
                  <textarea
                    className="chatMessageInput"
                    placeholder="write something..."
                    onChange={(e) => setNewMessage(e.target.value)}
                    value={newMessage}
                  ></textarea>
                  <button className="chatSubmitButton" onClick={handleSubmit}>
                    Send
                  </button>
                </div>
              </>
            ) : (
              <span className="noConversationText">
                Open a conversation to start a chat.
              </span>
            )}
          </div>
        </div>
        <div className="chatOnline">
          <div className="chatOnlineWrapper">
            <ChatOnline
              onlineUsers={onlineUsers}
              currentId={user._id}
              setCurrentChat={setCurrentChat}
            />
          </div>
        </div>
      </div>
    </>
  );
}
