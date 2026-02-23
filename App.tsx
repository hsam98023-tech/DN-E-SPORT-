import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  onAuthStateChanged, 
  signOut, 
  updateProfile,
  User 
} from 'firebase/auth';
import { 
  getDatabase, 
  ref, 
  push, 
  onValue, 
  serverTimestamp, 
  query, 
  limitToLast,
  remove,
  set,
  update,
  onDisconnect
} from 'firebase/database';
import { 
  getStorage, 
  ref as storageRef, 
  uploadBytes, 
  getDownloadURL 
} from 'firebase/storage';
import { Send, LogOut, User as UserIcon, Lock, Mail, MessageSquare, Shield, Trash2, AlertCircle, Camera, Settings, X, Search, Reply, CornerUpLeft, Image as ImageIcon, Mic, Smile, Edit2, Check, XCircle, Heart, ThumbsUp, Laugh, Play, Square, Pause } from 'lucide-react';
import EmojiPicker, { Theme } from 'emoji-picker-react';

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyAK2_yEZjnQlh1kecTT4YhXqnypmbIvauU",
  authDomain: "dn--clan.firebaseapp.com",
  databaseURL: "https://dn--clan-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "dn--clan",
  storageBucket: "dn--clan.firebasestorage.app",
  messagingSenderId: "512950012763",
  appId: "1:512950012763:web:73ec664e3c6051a53ce87e",
  measurementId: "G-3CCRYML910"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);
const storage = getStorage(app);

// Types
interface Message {
  id: string;
  text: string;
  uid: string;
  displayName: string;
  photoURL?: string;
  timestamp: number;
  replyTo?: {
    id: string;
    text: string;
    displayName: string;
  };
  imageUrl?: string;
  audioUrl?: string;
  isEdited?: boolean;
  reactions?: Record<string, string>;
}

type RawMessage = Omit<Message, 'id'>;

interface Presence {
  status: 'online' | 'offline' | 'away';
  lastChanged: number;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-500/30">
      {user ? <ChatRoom user={user} /> : <Auth />}
    </div>
  );
}

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        if (!name.trim()) {
          throw new Error('يرجى إدخال اسمك');
        }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, {
          displayName: name
        });
      }
    } catch (err: any) {
      console.error(err);
      switch (err.code) {
        case 'auth/email-already-in-use':
          setError('هذا البريد الإلكتروني مستخدم بالفعل.');
          break;
        case 'auth/invalid-email':
          setError('البريد الإلكتروني غير صالح.');
          break;
        case 'auth/weak-password':
          setError('كلمة المرور ضعيفة جداً.');
          break;
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          setError('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
          break;
        default:
          setError(err.message || 'حدث خطأ أثناء المصادقة.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none"></div>
      
      <div className="w-full max-w-md bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 p-8 rounded-3xl shadow-2xl relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-500 mb-4">
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Clan DN</h1>
          <p className="text-zinc-400 text-sm">
            {isLogin ? 'سجل دخولك للوصول إلى الشات' : 'أنشئ حسابك وانضم للكلان'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm text-center" dir="rtl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" dir="rtl">
          {!isLogin && (
            <div className="relative">
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-zinc-500">
                <UserIcon className="h-5 w-5" />
              </div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="اسمك في الكلان"
                className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-xl py-3 pr-12 pl-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                required={!isLogin}
              />
            </div>
          )}

          <div className="relative">
            <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-zinc-500">
              <Mail className="h-5 w-5" />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="البريد الإلكتروني"
              className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-xl py-3 pr-12 pl-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
              required
            />
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-zinc-500">
              <Lock className="h-5 w-5" />
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="كلمة المرور"
              className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-xl py-3 pr-12 pl-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-3 px-4 rounded-xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center mt-6"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              isLogin ? 'تسجيل الدخول' : 'إنشاء حساب'
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            className="text-sm text-zinc-400 hover:text-emerald-400 transition-colors"
          >
            {isLogin ? 'ليس لديك حساب؟ أنشئ حساباً جديداً' : 'لديك حساب بالفعل؟ سجل دخولك'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ChatRoom({ user }: { user: User }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [presence, setPresence] = useState<Record<string, 'online' | 'offline' | 'away'>>({});
  const [newMessage, setNewMessage] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [newDisplayName, setNewDisplayName] = useState(user.displayName || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  
  // New feature states
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editMessageText, setEditMessageText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [mediaUploading, setMediaUploading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatImageInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDisplayName.trim() || isUpdatingProfile) return;

    setIsUpdatingProfile(true);
    setSettingsError(null);

    try {
      await updateProfile(user, { displayName: newDisplayName });
      setIsSettingsOpen(false);
      // Refresh to show new name
      window.location.reload();
    } catch (error: any) {
      console.error('Update profile error:', error);
      setSettingsError('فشل تحديث الاسم. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'online': return 'bg-emerald-500';
      case 'away': return 'bg-amber-500';
      case 'offline': return 'bg-zinc-500';
      default: return 'bg-zinc-500';
    }
  };

  useEffect(() => {
    const userStatusRef = ref(db, `presence/${user.uid}`);
    const connectedRef = ref(db, '.info/connected');

    const unsubscribe = onValue(connectedRef, (snap) => {
      if (snap.val() === true) {
        onDisconnect(userStatusRef).set({
          status: 'offline',
          lastChanged: serverTimestamp(),
        });

        set(userStatusRef, {
          status: 'online',
          lastChanged: serverTimestamp(),
        });
      }
    });

    return () => {
      unsubscribe();
      set(userStatusRef, {
        status: 'offline',
        lastChanged: serverTimestamp(),
      });
    };
  }, [user.uid]);

  useEffect(() => {
    const presenceRef = ref(db, 'presence');
    const unsubscribe = onValue(presenceRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const statuses: Record<string, any> = {};
        Object.entries(data).forEach(([uid, val]: [string, any]) => {
          statuses[uid] = val.status;
        });
        setPresence(statuses);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleProfilePicUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type and size (e.g., < 2MB)
    if (!file.type.startsWith('image/')) {
      setActionError('يرجى اختيار ملف صورة صالح.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setActionError('حجم الصورة يجب أن يكون أقل من 2 ميجابايت.');
      return;
    }

    setIsUploading(true);
    setSettingsError(null);

    try {
      const formData = new FormData();
      formData.append('image', file);
      
      const response = await fetch(`https://api.imgbb.com/1/upload?key=9b837606d788f4d7ec3028cff970b5bc`, {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      if (!result.success) throw new Error('ImgBB upload failed');
      
      const photoURL = result.data.url;
      
      await updateProfile(user, { photoURL });
      window.location.reload();
    } catch (error: any) {
      console.error('Upload error:', error);
      setSettingsError('فشل تحميل الصورة عبر ImgBB. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsUploading(false);
    }
  };

  // Helper for retrying network operations
  const withRetry = async <T,>(operation: () => Promise<T> | PromiseLike<T>, maxAttempts = 3): Promise<T> => {
    let attempt = 1;
    while (attempt <= maxAttempts) {
      try {
        return await operation();
      } catch (error: any) {
        if (attempt === maxAttempts) throw error;
        // Wait before retrying (exponential backoff: 1s, 2s)
        await new Promise(resolve => setTimeout(resolve, attempt * 1000));
        attempt++;
      }
    }
    throw new Error('Max attempts reached');
  };

  const playNotificationSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch (e) {
      console.error('Audio play failed', e);
    }
  };

  useEffect(() => {
    const messagesRef = ref(db, 'messages');
    const q = query(messagesRef, limitToLast(100));

    const unsubscribe = onValue(q, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const messageList = Object.entries(data).map(([key, value]) => ({
          id: key,
          ...(value as RawMessage),
        }));
        
        // Check for new messages to play sound
        setMessages(prev => {
          if (prev.length > 0 && messageList.length > prev.length) {
            const lastMsg = messageList[messageList.length - 1];
            if (lastMsg.uid !== user.uid) {
              playNotificationSound();
            }
          }
          return messageList;
        });
      } else {
        setMessages([]);
      }
    });

    return () => unsubscribe();
  }, [user.uid]);

  useEffect(() => {
    const typingRef = ref(db, 'typing');
    const unsubscribe = onValue(typingRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const usersTyping = Object.entries(data)
          .filter(([uid, val]: [string, any]) => val.isTyping && uid !== user.uid)
          .map(([_, val]: [string, any]) => val.displayName);
        setTypingUsers(usersTyping);
      } else {
        setTypingUsers([]);
      }
    });
    return () => unsubscribe();
  }, [user.uid]);

  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setNewMessage(text);
    
    const typingRef = ref(db, `typing/${user.uid}`);
    set(typingRef, {
      isTyping: text.length > 0,
      displayName: user.displayName || 'عضو الكلان'
    });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      set(typingRef, { isTyping: false, displayName: user.displayName || 'عضو الكلان' });
    }, 2000);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newMessage.trim() || isSending) return;

    if (editingMessageId) {
      handleSaveEdit();
      return;
    }

    const textToSend = newMessage;
    const currentReply = replyingTo;
    setNewMessage('');
    setReplyingTo(null);
    setShowEmojiPicker(false);
    setIsSending(true);
    setActionError(null);
    
    // Clear typing status
    set(ref(db, `typing/${user.uid}`), { isTyping: false, displayName: user.displayName || 'عضو الكلان' });

    try {
      const messagesRef = ref(db, 'messages');
      await withRetry(() => push(messagesRef, {
        text: textToSend,
        uid: user.uid,
        displayName: user.displayName || 'عضو الكلان',
        photoURL: user.photoURL || null,
        timestamp: serverTimestamp(),
        ...(currentReply && {
          replyTo: {
            id: currentReply.id,
            text: currentReply.text,
            displayName: currentReply.displayName
          }
        })
      }));
    } catch (error: any) {
      console.error('Send error:', error);
      setNewMessage(textToSend); // Restore message
      setReplyingTo(currentReply); // Restore reply
      if (error.code === 'NETWORK_ERROR' || error.message.includes('network')) {
        setActionError('فشل الإرسال بسبب مشكلة في الشبكة. يرجى المحاولة مرة أخرى.');
      } else {
        setActionError('حدث خطأ أثناء إرسال الرسالة.');
      }
      // Auto-hide error after 5 seconds
      setTimeout(() => setActionError(null), 5000);
    } finally {
      setIsSending(false);
    }
  };

  const handleDelete = async (messageId: string) => {
    if (!window.confirm('هل أنت متأكد من حذف هذه الرسالة؟')) return;
    
    setActionError(null);
    try {
      const messageRef = ref(db, `messages/${messageId}`);
      await withRetry(() => remove(messageRef));
    } catch (error: any) {
      console.error('Delete error:', error);
      if (error.code === 'NETWORK_ERROR' || error.message.includes('network')) {
        setActionError('فشل الحذف بسبب مشكلة في الشبكة. يرجى المحاولة مرة أخرى.');
      } else {
        setActionError('حدث خطأ أثناء حذف الرسالة.');
      }
      setTimeout(() => setActionError(null), 5000);
    }
  };

  const handleEditClick = (msg: Message) => {
    setEditingMessageId(msg.id);
    setNewMessage(msg.text);
    setShowEmojiPicker(false);
  };

  const handleSaveEdit = async () => {
    if (!editingMessageId || !newMessage.trim()) return;
    
    setIsSending(true);
    try {
      const messageRef = ref(db, `messages/${editingMessageId}`);
      await update(messageRef, {
        text: newMessage,
        isEdited: true
      });
      setEditingMessageId(null);
      setNewMessage('');
    } catch (error) {
      console.error('Edit error:', error);
      setActionError('حدث خطأ أثناء تعديل الرسالة.');
    } finally {
      setIsSending(false);
    }
  };

  const handleReact = async (messageId: string, emoji: string) => {
    try {
      const reactionRef = ref(db, `messages/${messageId}/reactions`);
      const msg = messages.find(m => m.id === messageId);
      const currentReactions = msg?.reactions || {};
      
      if (currentReactions[user.uid] === emoji) {
        // Remove reaction if clicking the same one
        const newReactions = { ...currentReactions };
        delete newReactions[user.uid];
        await update(ref(db, `messages/${messageId}`), { reactions: newReactions });
      } else {
        // Add/Update reaction
        await update(reactionRef, { [user.uid]: emoji });
      }
    } catch (error) {
      console.error('Reaction error:', error);
    }
  };

  const handleChatImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      setActionError('يرجى اختيار ملف صورة صالح.');
      return;
    }
    
    setMediaUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      
      const response = await fetch(`https://api.imgbb.com/1/upload?key=9b837606d788f4d7ec3028cff970b5bc`, {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      if (!result.success) throw new Error('ImgBB upload failed');
      
      const imageUrl = result.data.url;
      
      const messagesRef = ref(db, 'messages');
      await push(messagesRef, {
        text: 'صورة',
        uid: user.uid,
        displayName: user.displayName || 'عضو الكلان',
        photoURL: user.photoURL || null,
        timestamp: serverTimestamp(),
        imageUrl
      });
    } catch (error) {
      console.error('Image upload error:', error);
      setActionError('فشل إرسال الصورة عبر ImgBB.');
    } finally {
      setMediaUploading(false);
    }
  };

  const formatTime = (timestamp: number) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredMessages = messages.filter(msg => 
    msg.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    msg.displayName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 overflow-hidden" dir="rtl">
      {/* Sidebar - Discord Style */}
      <aside className="hidden md:flex flex-col w-64 bg-zinc-900 border-l border-zinc-800">
        <div className="p-4 border-b border-zinc-800 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <h2 className="font-bold text-lg">Clan DN</h2>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          <div className="px-2 py-3 text-xs font-bold text-zinc-500 uppercase tracking-wider">القنوات النصية</div>
          <button className="w-full flex items-center gap-2 px-2 py-2 rounded-lg bg-zinc-800 text-white">
            <span className="text-zinc-500 text-xl">#</span>
            <span>العامة</span>
          </button>
          <button className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200 transition-all">
            <span className="text-zinc-500 text-xl">#</span>
            <span>الاقتراحات</span>
          </button>
          <button className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200 transition-all">
            <span className="text-zinc-500 text-xl">#</span>
            <span>الدعم-الفني</span>
          </button>
        </div>

        <div className="p-3 bg-zinc-950/50 border-t border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative">
              {user.photoURL ? (
                <img src={user.photoURL} alt="" className="w-8 h-8 rounded-full object-cover" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-500">
                  <UserIcon className="w-4 h-4" />
                </div>
              )}
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-zinc-900 bg-emerald-500"></div>
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold truncate max-w-[100px]">{user.displayName || 'عضو'}</span>
              <span className="text-[10px] text-zinc-500">متصل</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setIsSettingsOpen(true)} className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg">
              <Settings className="w-4 h-4" />
            </button>
            <button onClick={() => signOut(auth)} className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-zinc-900/80 backdrop-blur-md border-b border-zinc-800 px-6 py-3 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="md:hidden w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-zinc-100 flex items-center gap-2">
                <span className="text-zinc-500 md:hidden">#</span>
                العامة
              </h1>
              <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                {typingUsers.length > 0 ? `${typingUsers.join(', ')} يكتب...` : 'متصل الآن'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Search Bar */}
            <div className="hidden sm:flex items-center relative w-48 md:w-64">
              <Search className="absolute right-3 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="بحث..."
                className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-lg py-1.5 pr-9 pl-3 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            
            <div className="md:hidden flex items-center gap-2">
              <button onClick={() => setIsSettingsOpen(true)} className="p-2 text-zinc-400 hover:text-white">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">إعدادات الحساب</h2>
              <button 
                onClick={() => setIsSettingsOpen(false)}
                className="p-2 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-xl transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-8">
              {settingsError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
                  <AlertCircle className="w-4 h-4" />
                  {settingsError}
                </div>
              )}

              {/* Profile Picture Section */}
              <div className="flex flex-col items-center gap-4">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-3xl overflow-hidden border-2 border-emerald-500/20 bg-zinc-800">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-500">
                        <UserIcon className="w-10 h-10" />
                      </div>
                    )}
                  </div>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="absolute -bottom-2 -right-2 p-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl shadow-lg transition-all active:scale-90 disabled:opacity-50"
                  >
                    {isUploading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <Camera className="w-5 h-5" />
                    )}
                  </button>
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-white">صورة الملف الشخصي</p>
                  <p className="text-xs text-zinc-500 mt-1">اضغط على الكاميرا لتغيير الصورة</p>
                </div>
              </div>

              {/* Display Name Form */}
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2 pr-1">اسم العرض</label>
                  <input
                    type="text"
                    value={newDisplayName}
                    onChange={(e) => setNewDisplayName(e.target.value)}
                    placeholder="أدخل اسمك الجديد"
                    className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                    required
                  />
                </div>
                
                <button
                  type="submit"
                  disabled={isUpdatingProfile || newDisplayName === user.displayName}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-3 rounded-2xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
                >
                  {isUpdatingProfile ? 'جاري التحديث...' : 'حفظ التغييرات'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Messages Area */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scroll-smooth relative">
        {/* Mobile Search Bar */}
        <div className="md:hidden mb-4 relative">
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-zinc-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="البحث في الرسائل..."
            className="w-full bg-zinc-900 border border-zinc-800 text-white rounded-xl py-2 pr-10 pl-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all placeholder:text-zinc-600"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-500 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {actionError && (
          <div className="sticky top-0 z-20 mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center justify-center gap-2 shadow-lg backdrop-blur-md animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="w-4 h-4" />
            {actionError}
          </div>
        )}

        {filteredMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-4">
            <MessageSquare className="w-12 h-12 opacity-20" />
            <p>{searchTerm ? 'لم يتم العثور على رسائل تطابق بحثك.' : 'لا توجد رسائل بعد. كن أول من يرسل!'}</p>
          </div>
        ) : (
          filteredMessages.map((msg, index) => {
            const isMe = msg.uid === user.uid;
            const showName = index === 0 || messages[index - 1].uid !== msg.uid;

            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isMe ? 'flex-row' : 'flex-row-reverse'}`}
              >
                {!isMe && (
                  <div className="flex-shrink-0 mt-1 relative">
                    {msg.photoURL ? (
                      <img src={msg.photoURL} alt="" className="w-10 h-10 rounded-xl object-cover border border-zinc-800 shadow-sm" />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-500 border border-zinc-700">
                        <UserIcon className="w-5 h-5" />
                      </div>
                    )}
                    <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-zinc-950 ${getStatusColor(presence[msg.uid])}`}></div>
                  </div>
                )}
                
                <div className={`flex flex-col flex-1 ${isMe ? 'items-start' : 'items-end'}`}>
                  {showName && (
                    <div className={`flex items-center gap-2 mb-1 px-1 ${isMe ? 'flex-row' : 'flex-row-reverse'}`}>
                      <span className="text-xs text-zinc-500">
                        {isMe ? 'أنت' : msg.displayName}
                      </span>
                      <span className={`text-[8px] px-1.5 py-0.5 rounded-full border uppercase font-bold tracking-tighter ${
                        presence[msg.uid] === 'online' ? 'text-emerald-500 border-emerald-500/20 bg-emerald-500/5' : 'text-zinc-500 border-zinc-500/20 bg-zinc-500/5'
                      }`}>
                        {presence[msg.uid] || 'offline'}
                      </span>
                    </div>
                  )}
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] px-4 py-2.5 rounded-2xl relative group ${
                      isMe
                        ? 'bg-emerald-600 text-white rounded-tr-sm'
                        : 'bg-zinc-800 text-zinc-100 rounded-tl-sm'
                    }`}
                  >
                    {msg.replyTo && (
                      <div className={`mb-2 p-2 rounded-lg text-xs border-r-2 ${
                        isMe ? 'bg-emerald-700/50 border-emerald-300 text-emerald-100' : 'bg-zinc-700/50 border-zinc-500 text-zinc-300'
                      }`}>
                        <span className="font-bold block mb-0.5">{msg.replyTo.displayName}</span>
                        <p className="truncate opacity-80">{msg.replyTo.text}</p>
                      </div>
                    )}

                    <div className={`absolute top-2 ${isMe ? '-left-24' : '-right-24'} flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-all`}>
                      <button
                        onClick={() => setReplyingTo(msg)}
                        className="p-1.5 text-zinc-500 hover:text-emerald-400 hover:bg-emerald-400/10 rounded-lg"
                        title="رد"
                      >
                        <Reply className="w-4 h-4" />
                      </button>
                      <div className="relative group/react">
                        <button
                          className="p-1.5 text-zinc-500 hover:text-amber-400 hover:bg-amber-400/10 rounded-lg"
                          title="تفاعل"
                        >
                          <Smile className="w-4 h-4" />
                        </button>
                        <div className={`absolute top-0 ${isMe ? 'right-full mr-2' : 'left-full ml-2'} hidden group-hover/react:flex bg-zinc-800 border border-zinc-700 rounded-full p-1 shadow-xl gap-1 z-10`}>
                          {['👍', '❤️', '😂', '😮', '😢', '🙏'].map(emoji => (
                            <button
                              key={emoji}
                              onClick={() => handleReact(msg.id, emoji)}
                              className="w-8 h-8 hover:bg-zinc-700 rounded-full flex items-center justify-center transition-colors text-lg"
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      </div>
                      {isMe && (
                        <>
                          <button
                            onClick={() => handleEditClick(msg)}
                            className="p-1.5 text-zinc-500 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg"
                            title="تعديل الرسالة"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(msg.id)}
                            className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg"
                            title="حذف الرسالة"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>

                    {msg.imageUrl && (
                      <div className="mb-2 rounded-xl overflow-hidden border border-zinc-700/50">
                        <img src={msg.imageUrl} alt="صورة مرسلة" className="max-w-full h-auto max-h-64 object-contain" />
                      </div>
                    )}

                    {msg.audioUrl && (
                      <div className="mb-2">
                        <audio controls className="max-w-[200px] h-10">
                          <source src={msg.audioUrl} type="audio/webm" />
                        </audio>
                      </div>
                    )}

                    {msg.text && msg.text !== 'صورة' && msg.text !== 'رسالة صوتية' && (
                      <p className="text-sm sm:text-base leading-relaxed break-words whitespace-pre-wrap">
                        {msg.text.split(/(@\S+)/).map((part, i) => 
                          part.startsWith('@') ? (
                            <span key={i} className="text-emerald-400 font-bold bg-emerald-400/10 px-1 rounded">{part}</span>
                          ) : (
                            <span key={i}>{part}</span>
                          )
                        )}
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-1 gap-4">
                      <div className="flex gap-1 flex-wrap">
                        {msg.reactions && ((Object.values(msg.reactions) as string[]).reduce((acc, emoji) => {
                          const existing = acc.find(r => r.emoji === emoji);
                          if (existing) existing.count++;
                          else acc.push({ emoji, count: 1 });
                          return acc;
                        }, [] as {emoji: string, count: number}[])).map((reaction, i) => (
                          <span key={i} className="bg-zinc-900/50 text-xs px-1.5 py-0.5 rounded-full border border-zinc-700/50">
                            {reaction.emoji} {reaction.count > 1 && <span className="opacity-70 ml-1">{reaction.count}</span>}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-1 opacity-60">
                        {msg.isEdited && <span className="text-[10px] italic">تم التعديل</span>}
                        <span
                          className={`text-[10px] ${
                            isMe ? 'text-emerald-100 text-left' : 'text-zinc-400 text-right'
                          }`}
                        >
                          {formatTime(msg.timestamp)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {isMe && (
                  <div className="flex-shrink-0 mt-1 relative">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="" className="w-10 h-10 rounded-xl object-cover border border-emerald-500/20 shadow-sm" />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                        <UserIcon className="w-5 h-5" />
                      </div>
                    )}
                    <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-zinc-950 ${getStatusColor(presence[user.uid])}`}></div>
                  </div>
                )}
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Typing Indicator */}
      {typingUsers.length > 0 && (
        <div className="max-w-4xl mx-auto px-4 pb-2 text-xs text-emerald-400 animate-pulse">
          {typingUsers.join(' و ')} {typingUsers.length === 1 ? 'يكتب' : 'يكتبون'} الآن...
        </div>
      )}

      {/* Input Area */}
      <footer className="bg-zinc-900/80 backdrop-blur-md border-t border-zinc-800 p-4 relative">
        <form
          onSubmit={handleSend}
          className="max-w-4xl mx-auto flex flex-col gap-2 relative"
        >
          {showEmojiPicker && (
            <div className="absolute bottom-full right-0 mb-2 z-50">
              <EmojiPicker 
                onEmojiClick={(emojiData) => setNewMessage(prev => prev + emojiData.emoji)}
                theme={Theme.DARK}
              />
            </div>
          )}

          {editingMessageId && (
            <div className="flex items-center justify-between bg-blue-900/20 border border-blue-500/30 rounded-xl p-3 mb-1 animate-in slide-in-from-bottom-2">
              <div className="flex items-start gap-3 overflow-hidden">
                <Edit2 className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div className="overflow-hidden">
                  <span className="text-xs font-bold text-blue-400 block mb-1">تعديل الرسالة</span>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => {
                  setEditingMessageId(null);
                  setNewMessage('');
                }}
                className="p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-700 rounded-lg transition-colors flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          {replyingTo && (
            <div className="flex items-center justify-between bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-3 mb-1 animate-in slide-in-from-bottom-2">
              <div className="flex items-start gap-3 overflow-hidden">
                <CornerUpLeft className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                <div className="overflow-hidden">
                  <span className="text-xs font-bold text-emerald-400 block mb-1">الرد على {replyingTo.displayName}</span>
                  <p className="text-sm text-zinc-300 truncate">{replyingTo.text}</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setReplyingTo(null)}
                className="p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-700 rounded-lg transition-colors flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          <div className="flex items-end gap-2">
            <div className="flex-1 flex items-center bg-zinc-950 border border-zinc-800 rounded-2xl focus-within:ring-2 focus-within:ring-emerald-500/50 focus-within:border-emerald-500 transition-all">
              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="p-3 text-zinc-500 hover:text-emerald-400 transition-colors"
              >
                <Smile className="w-5 h-5" />
              </button>
              
              <input
                type="text"
                value={newMessage}
                onChange={handleTyping}
                placeholder="اكتب رسالتك هنا..."
                className="flex-1 bg-transparent text-white py-3 px-2 focus:outline-none"
              />

              <input 
                type="file" 
                ref={chatImageInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleChatImageUpload} 
              />
              <button
                type="button"
                onClick={() => chatImageInputRef.current?.click()}
                disabled={mediaUploading}
                className="p-3 text-zinc-500 hover:text-emerald-400 transition-colors disabled:opacity-50"
              >
                <ImageIcon className="w-5 h-5" />
              </button>
            </div>
            <button
              type="submit"
              disabled={!newMessage.trim() || isSending || mediaUploading}
              className="bg-emerald-600 hover:bg-emerald-500 text-white p-3 rounded-2xl transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex-shrink-0"
            >
              {isSending || mediaUploading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <Send className="w-5 h-5 rotate-180" />
              )}
            </button>
          </div>
        </form>
      </footer>
    </div>
  </div>
  );
}
