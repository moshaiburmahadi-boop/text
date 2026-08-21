import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Send, 
  Image, 
  ArrowLeft, 
  CheckCircle2, 
  Phone, 
  Video, 
  Info, 
  Plus,
  Smile,
  Sparkles
} from 'lucide-react';
import { Conversation, Message, Profile } from '../../types';
import { dataService, subscribeToDataChanges } from '../../lib/dataService';
import { useAuth } from '../../context/AuthContext';

interface MessagesViewProps {
  onUserClick?: (profile: Profile) => void;
}

export const MessagesView: React.FC<MessagesViewProps> = ({ onUserClick }) => {
  const { currentUser } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadData = async () => {
    if (!currentUser) return;
    const convList = await dataService.getConversations(currentUser.id);
    setConversations(convList);
    if (!activeConvId && convList.length > 0) {
      setActiveConvId(convList[0].id);
    }
  };

  useEffect(() => {
    loadData();
    const unsub = subscribeToDataChanges(() => {
      loadData();
    });
    return () => unsub();
  }, [currentUser?.id]);

  useEffect(() => {
    if (!activeConvId) return;
    const loadMessages = async () => {
      const msgList = await dataService.getMessages(activeConvId);
      setMessages(msgList);
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 50);
    };
    loadMessages();
  }, [activeConvId]);

  const activeConversation = conversations.find(c => c.id === activeConvId);
  const recipient = activeConversation?.participants.find(p => p.id !== currentUser?.id) || activeConversation?.participants[0];

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConvId || !currentUser) return;

    const text = inputText;
    setInputText('');

    try {
      await dataService.sendMessage(activeConvId, currentUser, text);
      const updatedMessages = await dataService.getMessages(activeConvId);
      setMessages(updatedMessages);
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

      // Simulated realistic recipient reply response after 2 seconds
      if (recipient && recipient.id !== currentUser.id) {
        setTimeout(async () => {
          setIsTyping(true);
          setTimeout(async () => {
            setIsTyping(false);
            const replies = [
              'Got it! Looking into the tokens now.',
              'Looks super crisp on OLED.',
              'Agreed, the typography hierarchy feels much stronger.',
              'Let’s ship this in the next release!'
            ];
            const randomReply = replies[Math.floor(Math.random() * replies.length)];
            await dataService.sendMessage(activeConvId, recipient, randomReply);
            const fresh = await dataService.getMessages(activeConvId);
            setMessages(fresh);
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
          }, 1500);
        }, 1000);
      }
    } catch (err) {
      console.error('Failed to send message', err);
    }
  };

  const filteredConversations = conversations.filter(c => {
    const target = c.participants.find(p => p.id !== currentUser?.id);
    if (!target) return true;
    const nameMatch = target.displayName.toLowerCase().includes(searchQuery.toLowerCase());
    const userMatch = target.username.toLowerCase().includes(searchQuery.toLowerCase());
    const lastMatch = c.lastMessage?.toLowerCase().includes(searchQuery.toLowerCase());
    return nameMatch || userMatch || lastMatch;
  });

  return (
    <div className="flex-1 flex h-[calc(100vh-60px)] md:h-screen overflow-hidden bg-black">
      {/* Conversations List Panel */}
      <div className={`w-full md:w-[320px] xl:w-[380px] border-r border-[#2F3336] flex flex-col h-full ${
        activeConvId ? 'hidden md:flex' : 'flex'
      }`}>
        {/* Header */}
        <div className="p-4 border-b border-[#2F3336] flex items-center justify-between">
          <h1 className="font-extrabold text-xl text-white tracking-tight">Messages</h1>
          <button 
            className="p-2 rounded-full hover:bg-[#1c1b1b] text-[#1D9BF0] transition-colors cursor-pointer"
            title="New message"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-3 border-b border-[#2F3336]/60">
          <div className="relative">
            <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-[#71767B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Direct Messages"
              className="w-full bg-[#16181c] border border-[#2F3336] rounded-full py-2 pl-10 pr-4 text-xs text-white placeholder-[#71767B] focus:outline-none focus:border-[#1D9BF0]"
            />
          </div>
        </div>

        {/* Conversations Scrollable List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#2F3336]/40">
          {filteredConversations.map((conv) => {
            const other = conv.participants.find(p => p.id !== currentUser?.id) || conv.participants[0];
            const isActive = conv.id === activeConvId;
            return (
              <div
                key={conv.id}
                onClick={() => setActiveConvId(conv.id)}
                className={`p-3.5 flex items-center gap-3 hover:bg-[#131313] transition-colors cursor-pointer ${
                  isActive ? 'bg-[#16181c] border-l-2 border-[#1D9BF0]' : ''
                }`}
              >
                <div className="relative shrink-0">
                  <img
                    src={other?.avatarUrl}
                    alt={other?.displayName}
                    className="w-12 h-12 rounded-full object-cover border border-[#2F3336]"
                  />
                  {other?.isOnline && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-black" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="font-bold text-sm text-white truncate">
                        {conv.isGroup ? conv.groupName : other?.displayName}
                      </span>
                      {other?.isVerified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#1D9BF0] shrink-0" />
                      )}
                    </div>
                    <span className="text-[11px] text-[#71767B] shrink-0">
                      {conv.lastMessageTime ? new Date(conv.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                  </div>

                  <p className="text-xs text-[#89919d] truncate">
                    {conv.lastMessage || 'Start a conversation'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Conversation Chat Window */}
      <div className={`flex-1 flex flex-col h-full bg-[#070707] ${
        activeConvId ? 'flex' : 'hidden md:flex'
      }`}>
        {activeConversation && recipient ? (
          <>
            {/* Top Chat Header */}
            <div className="glass-nav border-b border-[#2F3336] px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveConvId(null)}
                  className="md:hidden p-1.5 rounded-full hover:bg-[#1c1b1b] text-white transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>

                <div 
                  onClick={() => onUserClick && onUserClick(recipient)}
                  className="flex items-center gap-3 cursor-pointer group"
                >
                  <div className="relative">
                    <img
                      src={recipient.avatarUrl}
                      alt={recipient.displayName}
                      className="w-10 h-10 rounded-full object-cover border border-[#2F3336] group-hover:border-[#1D9BF0]"
                    />
                    {recipient.isOnline && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-black" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-sm text-white group-hover:underline">
                        {activeConversation.isGroup ? activeConversation.groupName : recipient.displayName}
                      </span>
                      {recipient.isVerified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#1D9BF0]" />
                      )}
                    </div>
                    <span className="text-[11px] text-[#71767B]">
                      {recipient.isOnline ? 'Online now' : `@${recipient.username}`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Chat Actions */}
              <div className="flex items-center gap-1 text-[#bfc7d3]">
                <button className="p-2 rounded-full hover:bg-[#1c1b1b] hover:text-white transition-colors">
                  <Phone className="w-4 h-4" />
                </button>
                <button className="p-2 rounded-full hover:bg-[#1c1b1b] hover:text-white transition-colors">
                  <Video className="w-4 h-4" />
                </button>
                <button className="p-2 rounded-full hover:bg-[#1c1b1b] hover:text-white transition-colors">
                  <Info className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Message Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {/* Recipient Profile Intro Card */}
              <div className="flex flex-col items-center justify-center py-6 text-center border-b border-[#2F3336]/40 mb-4">
                <img
                  src={recipient.avatarUrl}
                  alt={recipient.displayName}
                  className="w-16 h-16 rounded-full object-cover border border-[#2F3336] mb-2 shadow-lg"
                />
                <h3 className="font-bold text-base text-white">{recipient.displayName}</h3>
                <p className="text-xs text-[#71767B] mb-2">@{recipient.username}</p>
                <p className="text-xs text-[#89919d] max-w-sm">{recipient.bio}</p>
              </div>

              {/* Messages */}
              {messages.map((msg) => {
                const isMe = msg.senderId === currentUser?.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        isMe
                          ? 'bg-[#1D9BF0] text-white rounded-br-xs shadow-md shadow-[#1D9BF0]/15'
                          : 'bg-[#201f1f] text-[#e5e2e1] rounded-bl-xs border border-[#2F3336]/60'
                      }`}
                    >
                      {msg.content}
                    </div>
                    <span className="text-[10px] text-[#71767B] mt-1 px-1">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#201f1f] w-fit text-[#89919d] text-xs animate-pulse">
                  <span className="w-1.5 h-1.5 bg-[#89919d] rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-[#89919d] rounded-full animate-bounce delay-100" />
                  <span className="w-1.5 h-1.5 bg-[#89919d] rounded-full animate-bounce delay-200" />
                  <span className="ml-1 text-[11px]">{recipient.displayName} is typing...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input Bar */}
            <form onSubmit={handleSendMessage} className="glass-nav border-t border-[#2F3336] p-3 flex items-center gap-2">
              <button
                type="button"
                className="p-2 rounded-full hover:bg-[#1c1b1b] text-[#1D9BF0] transition-colors"
                title="Add Image"
              >
                <Image className="w-5 h-5" />
              </button>
              <button
                type="button"
                className="p-2 rounded-full hover:bg-[#1c1b1b] text-[#1D9BF0] transition-colors"
                title="Add Emoji"
              >
                <Smile className="w-5 h-5" />
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Start a new message"
                className="flex-1 bg-[#16181c] border border-[#2F3336] rounded-full px-4 py-2 text-sm text-white placeholder-[#71767B] focus:outline-none focus:border-[#1D9BF0]"
              />

              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-2.5 rounded-full bg-[#1D9BF0] hover:bg-[#1a8cd8] disabled:opacity-40 text-white transition-all cursor-pointer shadow-sm shadow-[#1D9BF0]/30"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#71767B]">
            <div className="w-16 h-16 rounded-full bg-[#131313] border border-[#2F3336] flex items-center justify-center mb-3">
              <Sparkles className="w-8 h-8 text-[#1D9BF0]" />
            </div>
            <h3 className="font-bold text-lg text-white mb-1">Select a Message</h3>
            <p className="text-xs text-[#89919d] max-w-xs">
              Choose from your existing conversations or start a new one to chat in real-time.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
