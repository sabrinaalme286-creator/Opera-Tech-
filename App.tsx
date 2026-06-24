
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  LayoutDashboard, 
  List, 
  Plus, 
  Search, 
  Trello, 
  LogOut, 
  User as UserIcon,
  ChevronRight,
  ChevronDown,
  AlertCircle,
  CheckCircle2,
  Clock,
  Printer,
  ArrowRight,
  Lock,
  MessageSquare,
  Send,
  StickyNote,
  Briefcase,
  TrendingUp,
  Target,
  Users,
  Download,
  Info,
  Tag,
  Cpu,
  RefreshCw,
  Camera,
  Bell,
  History,
  // Fix: Added ShieldCheck to imports
  ShieldCheck
} from 'lucide-react';
import { User, UserRole, OS, ViewState, OSStatus, OSLog, ChecklistItem, OSComment, OSAlert, OSChangeLog } from './types';
import { CHECKLISTS, STAGES_ORDER } from './constants';
import { 
  subscribeToOSList, 
  subscribeToAlerts, 
  saveOSInFirestore, 
  saveAlertInFirestore, 
  restoreBackupInFirestore 
} from './firebase';


const INITIAL_OS: OS[] = [
  {
    id: 'OS-1001',
    customerName: 'Editora Caminhos',
    productType: 'Livro Capa Dura',
    quantity: 500,
    entryDate: '2023-10-20',
    deliveryDate: '2023-11-05',
    observations: 'Papel pólen 80g, acabamento fosco.',
    currentStatus: OSStatus.PRINTING,
    priority: 'ALTA',
    logs: [
      { step: OSStatus.PRE_PRESS, action: 'INICIO', timestamp: '20/10/2023, 08:00:00', user: 'Ana' },
      { step: OSStatus.PRE_PRESS, action: 'FIM', timestamp: '20/10/2023, 10:30:00', user: 'Ana' },
      { step: OSStatus.PRINTING, action: 'INICIO', timestamp: '21/10/2023, 09:00:00', user: 'Carlos' },
    ],
    checklists: Object.keys(CHECKLISTS).reduce((acc, key) => {
      acc[key] = CHECKLISTS[key].map((label, idx) => ({
        id: `${key}-${idx}`,
        label,
        completed: key === OSStatus.PRE_PRESS
      }));
      return acc;
    }, {} as Record<string, ChecklistItem[]>),
    comments: [
      { id: '1', user: 'Ana', role: UserRole.PRE_PRESS, text: 'Arquivo finalizado com sucesso.', timestamp: '2023-10-20 10:31' }
    ],
    operatorPrePress: 'Ana',
    operatorPrinting: 'Carlos',
    operatorCutting: 'Sérgio',
    isRework: false,
    reworkReason: '',
    startTime: '2023-10-20T08:00',
    endTime: '',
    wastes: {
      'Pré-impressão': 8
    },
    wasteOperators: {
      'Pré-impressão': 'Ana'
    },
    wasteDescriptions: {
      'Pré-impressão': 'Ajuste de margem de sangria incorreto no PDF original'
    }
  },
  {
    id: 'OS-1002',
    customerName: 'Restaurante Sabor',
    productType: 'Cardápios Plastificados',
    quantity: 150,
    entryDate: '2023-10-18',
    deliveryDate: '2023-10-24',
    observations: 'Laminação brilhante rígida com cantos arredondados.',
    currentStatus: OSStatus.COMPLETED,
    priority: 'MEDIA',
    logs: [
      { step: OSStatus.PRE_PRESS, action: 'INICIO', timestamp: '18/10/2023, 10:00:00', user: 'Ana' },
      { step: OSStatus.PRE_PRESS, action: 'FIM', timestamp: '18/10/2023, 10:45:00', user: 'Ana' },
      { step: OSStatus.PRINTING, action: 'INICIO', timestamp: '18/10/2023, 11:00:00', user: 'Carlos' },
      { step: OSStatus.PRINTING, action: 'FIM', timestamp: '18/10/2023, 12:30:00', user: 'Carlos' },
      { step: OSStatus.CUTTING, action: 'INICIO', timestamp: '18/10/2023, 13:00:00', user: 'Matheus' },
      { step: OSStatus.CUTTING, action: 'FIM', timestamp: '18/10/2023, 14:15:00', user: 'Matheus' },
      { step: OSStatus.FINISHING, action: 'INICIO', timestamp: '18/10/2023, 14:30:00', user: 'Matheus' },
      { step: OSStatus.FINISHING, action: 'FIM', timestamp: '18/10/2023, 16:30:00', user: 'Matheus' },
    ],
    checklists: Object.keys(CHECKLISTS).reduce((acc, key) => {
      acc[key] = CHECKLISTS[key].map((label, idx) => ({
        id: `${key}-${idx}`,
        label,
        completed: true
      }));
      return acc;
    }, {} as Record<string, ChecklistItem[]>),
    comments: [
      { id: '2', user: 'Matheus', role: UserRole.CUTTING, text: 'Cantos cortados com faca especial.', timestamp: '2023-10-18 14:16' }
    ],
    operatorPrePress: 'Ana',
    operatorPrinting: 'Carlos',
    operatorCutting: 'Matheus',
    isRework: true,
    reworkReason: 'Erro de refile verificado na tiragem de teste, folha desalinhou na guilhotina.',
    startTime: '2023-10-18T10:00',
    endTime: '2023-10-18T16:30',
    wastes: {
      'Impressão': 15,
      'Corte': 4
    },
    wasteOperators: {
      'Impressão': 'Carlos',
      'Corte': 'Matheus'
    },
    wasteDescriptions: {
      'Impressão': 'Folhas de teste para acerto de cor Pantone',
      'Corte': 'Presença de rebaba na lâmina lateral da guilhotina'
    }
  },
  {
    id: 'OS-1003',
    customerName: 'Colégio Alpha',
    productType: 'Agendas Escolares',
    quantity: 1000,
    entryDate: '2023-10-15',
    deliveryDate: '2023-10-28',
    observations: 'Espiral duplo metálico, acabamento wire-o.',
    currentStatus: OSStatus.COMPLETED,
    priority: 'BAIXA',
    logs: [
      { step: OSStatus.PRE_PRESS, action: 'INICIO', timestamp: '15/10/2023, 09:00:00', user: 'Rita' },
      { step: OSStatus.PRE_PRESS, action: 'FIM', timestamp: '15/10/2023, 10:00:00', user: 'Rita' },
      { step: OSStatus.PRINTING, action: 'INICIO', timestamp: '15/10/2023, 10:15:00', user: 'Roberto' },
      { step: OSStatus.PRINTING, action: 'FIM', timestamp: '15/10/2023, 11:30:00', user: 'Roberto' },
      { step: OSStatus.CUTTING, action: 'INICIO', timestamp: '15/10/2023, 13:00:00', user: 'Sérgio' },
      { step: OSStatus.CUTTING, action: 'FIM', timestamp: '15/10/2023, 15:40:00', user: 'Sérgio' },
    ],
    checklists: Object.keys(CHECKLISTS).reduce((acc, key) => {
      acc[key] = CHECKLISTS[key].map((label, idx) => ({
        id: `${key}-${idx}`,
        label,
        completed: true
      }));
      return acc;
    }, {} as Record<string, ChecklistItem[]>),
    comments: [],
    operatorPrePress: 'Rita',
    operatorPrinting: 'Roberto',
    operatorCutting: 'Sérgio',
    isRework: false,
    reworkReason: '',
    startTime: '2023-10-15T09:00',
    endTime: '2023-10-15T15:40',
    wastes: {
      'Pré-impressão': 4,
      'Impressão': 18
    },
    wasteOperators: {
      'Pré-impressão': 'Rita',
      'Impressão': 'Roberto'
    },
    wasteDescriptions: {
      'Pré-impressão': 'Erro detectado na imposição de páginas da assinatura do miolo',
      'Impressão': 'Consumo excessivo de folhas de acerto para entintagem inicial'
    }
  }
];

const OPERATORS_LIST = [
  { username: 'admin', password: 'admin123', name: 'Gestor (Administrador)', role: UserRole.ADMIN },
  { username: 'ana', password: 'ana123', name: 'Ana', role: UserRole.PRE_PRESS },
  { username: 'bruno', password: 'bruno123', name: 'Bruno', role: UserRole.PRE_PRESS },
  { username: 'eduardo', password: 'eduardo123', name: 'Eduardo', role: UserRole.PRE_PRESS },
  { username: 'carlos', password: 'carlos123', name: 'Carlos', role: UserRole.PRINTING },
  { username: 'daniela', password: 'daniela123', name: 'Daniela', role: UserRole.PRINTING },
  { username: 'fabio', password: 'fabio123', name: 'Fabio', role: UserRole.PRINTING },
  { username: 'gabriel', password: 'gabriel123', name: 'Gabriel', role: UserRole.CUTTING },
  { username: 'helena', password: 'helena123', name: 'Helena', role: UserRole.CUTTING },
  { username: 'igor', password: 'igor123', name: 'Igor', role: UserRole.CUTTING },
  { username: 'julia', password: 'julia123', name: 'Julia', role: UserRole.FINISHING },
  { username: 'lucas', password: 'lucas123', name: 'Lucas', role: UserRole.FINISHING },
  { username: 'marisa', password: 'marisa123', name: 'Marisa', role: UserRole.FINISHING },
  { username: 'renato', password: 'renato123', name: 'Renato', role: UserRole.SHIPPING },
  { username: 'samara', password: 'samara123', name: 'Samara', role: UserRole.SHIPPING },
  { username: 'thiago', password: 'thiago123', name: 'Thiago', role: UserRole.SHIPPING }
];

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [selectedLoginRole, setSelectedLoginRole] = useState<UserRole | null>(null);
  const [view, setView] = useState<ViewState>('HOME');
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [osList, setOsList] = useState<OS[]>([]);
  const [alerts, setAlerts] = useState<OSAlert[]>([]);
  const [selectedOSId, setSelectedOSId] = useState<string | null>(null);
  const [showError, setShowError] = useState<string | null>(null);

  // Monitoring State
  const activeTaskRef = useRef<{ osId: string; stage: OSStatus } | null>(null);

  // Notifications Logic
  const playNotificationSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const now = ctx.currentTime;
      
      // Industrial dual-tone alert (D5 then A5)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, now); // D5
      gain1.gain.setValueAtTime(0.15, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880.00, now + 0.12); // A5
      gain2.gain.setValueAtTime(0.2, now + 0.12);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      
      osc1.start(now);
      osc1.stop(now + 0.4);
      osc2.start(now + 0.12);
      osc2.stop(now + 0.6);
    } catch (e) {
      console.warn('Could not play notification sound', e);
    }
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      console.log('Permissão de notificação:', permission);
    }
  };

  const sendNotification = (title: string, body: string) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then(reg => {
          reg.showNotification(title, {
            body,
            icon: 'https://cdn-icons-png.flaticon.com/512/2991/2991148.png',
            tag: 'opera-tech-notification',
            vibrate: [200, 100, 200],
            requireInteraction: true
          });
        }).catch(() => {
          new Notification(title, {
            body,
            icon: 'https://cdn-icons-png.flaticon.com/512/2991/2991148.png',
            tag: 'opera-tech-notification'
          });
        });
      } else {
        new Notification(title, {
          body,
          icon: 'https://cdn-icons-png.flaticon.com/512/2991/2991148.png',
          tag: 'opera-tech-notification'
        });
      }
    }
  };

  // Keep track of the previous osList to detect sector transitions in real-time
  const prevOsListRef = useRef<OS[]>([]);
  const isFirstLoadRef = useRef(true);

  // Subscribe to Firebase Firestore collections in real-time
  useEffect(() => {
    // Register Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then(reg => console.log('Service Worker registrado:', reg.scope))
        .catch(err => console.error('Erro ao registrar Service Worker:', err));
    }

    const unsubscribeOS = subscribeToOSList(
      INITIAL_OS, 
      (newList) => {
        // Only check for stage changes/transitions if it's not the initial database load
        if (!isFirstLoadRef.current && prevOsListRef.current.length > 0) {
          newList.forEach(os => {
            const prevOS = prevOsListRef.current.find(o => o.id === os.id);
            if (prevOS && os.currentStatus !== prevOS.currentStatus) {
              // The status has changed (advanced to another sector)!
              // Check if the new sector matches the currently logged in user's role
              if (user && (user.role as unknown as OSStatus) === os.currentStatus) {
                const title = `Nova O.S. no seu Setor`;
                const body = `Nova OS ${os.id} (${os.customerName}) disponível no seu setor!`;
                
                sendNotification(title, body);
                playNotificationSound();
              }
            }
          });
        }
        
        isFirstLoadRef.current = false;
        prevOsListRef.current = newList;
        setOsList(newList);
      },
      (err) => {
        console.error('Firestore subscription error:', err);
      }
    );

    const unsubscribeAlerts = subscribeToAlerts(
      (newAlerts) => {
        setAlerts(newAlerts);
      },
      (err) => {
        console.error('Firestore alerts subscription error:', err);
      }
    );

    return () => {
      unsubscribeOS();
      unsubscribeAlerts();
    };
  }, [user]);

  // Abandonment Logic
  const registerAbandonment = (osId: string, stage: OSStatus) => {
    const newAlert: OSAlert = {
      id: Math.random().toString(),
      osId,
      stage,
      user: user?.name || 'Desconhecido',
      timestamp: new Date().toLocaleString('pt-BR'),
      type: 'ABANDONO'
    };
    saveAlertInFirestore(newAlert);
    
    // Log in OS as well
    const targetOS = osList.find(o => o.id === osId);
    if (targetOS) {
      const updatedOS = {
        ...targetOS,
        logs: [...targetOS.logs, {
          step: stage,
          action: 'INTERRUPCAO' as const,
          timestamp: new Date().toLocaleString('pt-BR'),
          user: user?.name || 'Sistema'
        }]
      };
      saveOSInFirestore(updatedOS);
    }
  };

  // Hook for window closing/tab switch
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && activeTaskRef.current) {
        registerAbandonment(activeTaskRef.current.osId, activeTaskRef.current.stage);
      }
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (activeTaskRef.current) {
        registerAbandonment(activeTaskRef.current.osId, activeTaskRef.current.stage);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [user]);

  const hasCheckedUrlRef = useRef(false);
  useEffect(() => {
    if (hasCheckedUrlRef.current) return;
    const params = new URLSearchParams(window.location.search);
    const osParam = params.get('os');
    if (osParam) {
      const found = osList.find(o => o.id === osParam);
      if (found) {
        hasCheckedUrlRef.current = true;
        if (!user) {
          setUser({ id: 'system', name: 'Acesso Rápido', role: UserRole.ADMIN });
        }
        setSelectedOSId(osParam);
        setView('DETAILS');
      }
    }
  }, [osList, user]);

  const handleOSAccess = (osId: string) => {
    // If leaving a details view while a task was started
    if (view === 'DETAILS' && activeTaskRef.current) {
       registerAbandonment(activeTaskRef.current.osId, activeTaskRef.current.stage);
       activeTaskRef.current = null;
    }
    
    const os = osList.find(o => o.id === osId);
    if (!os) return;

    if (user && user.role !== UserRole.ADMIN) {
      if (os.currentStatus !== (user.role as unknown as OSStatus)) {
        setShowError(`Acesso Negado: Esta O.S. está atualmente no setor de "${os.currentStatus}", mas você pertence ao setor de "${user.role}".`);
        return;
      }
    }
    
    setSelectedOSId(osId);
    setView('DETAILS');
  };

  const handleExportBackup = () => {
    try {
      const dataStr = JSON.stringify({
        osList: osList,
        alerts: alerts,
        exportedAt: new Date().toISOString(),
        version: "1.0"
      }, null, 2);
      
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `opera_tech_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Erro ao gerar backup", e);
      setShowError("Ocorreu um erro ao gerar o arquivo de backup.");
    }
  };

  const getRequiredRole = (status: OSStatus): UserRole | null => {
    const map: Partial<Record<OSStatus, UserRole>> = {
      [OSStatus.PRE_PRESS]: UserRole.PRE_PRESS,
      [OSStatus.PRINTING]: UserRole.PRINTING,
      [OSStatus.CUTTING]: UserRole.CUTTING,
      [OSStatus.FINISHING]: UserRole.FINISHING,
      [OSStatus.SHIPPING]: UserRole.SHIPPING,
    };
    return map[status] || null;
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLoginRole) return;
    const found = OPERATORS_LIST.find(
      u => u.username.toLowerCase() === usernameInput.trim().toLowerCase() && u.password === passwordInput
    );
    if (found) {
      if (found.role !== selectedLoginRole) {
        setLoginError(`O operador "${found.name}" pertence ao setor de "${found.role}", mas você tentou entrar como "${selectedLoginRole}".`);
        return;
      }
      setUser({ id: found.username, name: found.name, role: found.role });
      requestNotificationPermission();
      setLoginError(null);
      setUsernameInput('');
      setPasswordInput('');
      setView('HOME');
    } else {
      setLoginError('Usuário ou senha inválidos para o setor selecionado.');
    }
  };

  const logout = () => {
    if (activeTaskRef.current) {
      registerAbandonment(activeTaskRef.current.osId, activeTaskRef.current.stage);
      activeTaskRef.current = null;
    }
    setUser(null);
    setSelectedLoginRole(null);
    setSelectedOSId(null);
    setView('HOME');
    window.history.replaceState({}, '', window.location.pathname);
  };

  const addOS = (newOS: Omit<OS, 'id' | 'currentStatus' | 'logs' | 'checklists' | 'comments'>) => {
    if (user?.role !== UserRole.ADMIN) {
      setShowError("Apenas administradores podem criar novos trabalhos.");
      return;
    }

    const osId = `OS-${Math.floor(1000 + Math.random() * 9000)}`;
    const os: OS = {
      ...newOS,
      id: osId,
      currentStatus: OSStatus.PRE_PRESS,
      logs: [],
      comments: [],
      changeLogs: [{
        id: Math.random().toString(),
        user: user.name,
        role: user.role,
        timestamp: new Date().toLocaleString('pt-BR'),
        description: `Ordem de Serviço criada por ${user.name}`
      }],
      checklists: Object.keys(CHECKLISTS).reduce((acc, key) => {
        acc[key] = CHECKLISTS[key].map((label, idx) => ({
          id: `${key}-${idx}`,
          label,
          completed: false
        }));
        return acc;
      }, {} as Record<string, ChecklistItem[]>)
    };
    saveOSInFirestore(os);
    setView('HOME');
  };

  const addComment = (osId: string, text: string) => {
    if (!text.trim() || !user) return;
    const targetOS = osList.find(o => o.id === osId);
    if (!targetOS) return;

    const newComment: OSComment = {
      id: Math.random().toString(),
      user: user.name,
      role: user.role,
      text,
      timestamp: new Date().toLocaleString('pt-BR')
    };
    const newLog: OSChangeLog = {
      id: Math.random().toString(),
      user: user.name,
      role: user.role,
      timestamp: new Date().toLocaleString('pt-BR'),
      description: `Adicionou um comentário: "${text.length > 30 ? text.substring(0, 30) + '...' : text}"`
    };
    const updatedOS: OS = { 
      ...targetOS, 
      comments: [...targetOS.comments, newComment],
      changeLogs: [newLog, ...(targetOS.changeLogs || [])]
    };
    saveOSInFirestore(updatedOS);
  };

  const updateOSStatus = (id: string, stageToAct: OSStatus, action: 'INICIO' | 'FIM') => {
    const o = osList.find(item => item.id === id);
    if (!o) return;

    if (user?.role !== UserRole.ADMIN) {
      const requiredRole = getRequiredRole(stageToAct);
      if (requiredRole && requiredRole !== user?.role) {
        setShowError(`Setor Diferente: Você é do perfil "${user?.role}".`);
        return;
      }
    }

    const username = user?.name || 'Sistema';
    const newLogs: OSLog[] = [...o.logs, {
      step: stageToAct,
      action,
      timestamp: new Date().toLocaleString('pt-BR'),
      user: username
    }];
    
    let finalStatus = o.currentStatus;
    let finalStartTime = o.startTime;
    let finalEndTime = o.endTime;

    // Auto-assign operators based on active worker
    let opPrePress = o.operatorPrePress;
    let opPrinting = o.operatorPrinting;
    let opCutting = o.operatorCutting;

    if (stageToAct === OSStatus.PRE_PRESS && !opPrePress) {
      opPrePress = username;
    } else if (stageToAct === OSStatus.PRINTING && !opPrinting) {
      opPrinting = username;
    } else if (stageToAct === OSStatus.CUTTING && !opCutting) {
      opCutting = username;
    }

    // Set global startTime when starting Pre-Press (first stage)
    if (stageToAct === OSStatus.PRE_PRESS && action === 'INICIO' && !finalStartTime) {
      finalStartTime = new Date().toISOString();
    }

    let changeDesc = '';
    if (action === 'INICIO') {
      changeDesc = `Iniciou a atividade na etapa de ${stageToAct}`;
    }

    if (action === 'FIM') {
      const currentIndex = STAGES_ORDER.indexOf(stageToAct);
      finalStatus = STAGES_ORDER[currentIndex + 1] || OSStatus.COMPLETED;
      
      if (finalStatus === OSStatus.COMPLETED) {
        finalEndTime = new Date().toISOString();
        changeDesc = `Finalizou a etapa de ${stageToAct}. Ordem de Serviço concluída.`;
      } else {
        changeDesc = `Finalizou a etapa de ${stageToAct}. Ordem de Serviço enviada para o setor de ${finalStatus}.`;
      }

      // Stop tracking abandonment for this task
      activeTaskRef.current = null;

      // Notify next sector
      if (finalStatus !== OSStatus.COMPLETED) {
        const title = `Nova O.S. no seu Setor`;
        const body = `Nova OS ${id} (${o.customerName}) disponível no seu setor!`;

        // If the current tab has a user logged into the destination sector, show & play locally
        if (user && (user.role as unknown as OSStatus === finalStatus)) {
          sendNotification(title, body);
          playNotificationSound();
        }

        // Broadcast to other tabs of the same app (which may be open on other monitors/tablets)
        try {
          const channel = new BroadcastChannel('opera_tech_notifications');
          channel.postMessage({
            type: 'OS_ADVANCED',
            osId: id,
            customerName: o.customerName,
            toStatus: finalStatus
          });
          channel.close();
        } catch (e) {
          console.error('Error broadcasting stage change:', e);
        }
      }
    } else {
      // Action INICIO - start tracking abandonment
      activeTaskRef.current = { osId: id, stage: stageToAct };
    }

    const newChangeLog: OSChangeLog = {
      id: Math.random().toString(),
      user: username,
      role: user?.role || UserRole.ADMIN,
      timestamp: new Date().toLocaleString('pt-BR'),
      description: changeDesc
    };

    const updatedOS: OS = { 
      ...o, 
      currentStatus: finalStatus, 
      logs: newLogs,
      operatorPrePress: opPrePress,
      operatorPrinting: opPrinting,
      operatorCutting: opCutting,
      startTime: finalStartTime,
      endTime: finalEndTime,
      changeLogs: [newChangeLog, ...(o.changeLogs || [])]
    };

    saveOSInFirestore(updatedOS);
  };

  const toggleChecklistItem = (osId: string, stage: OSStatus, itemId: string) => {
    if (user?.role !== UserRole.ADMIN) {
      const requiredRole = getRequiredRole(stage);
      if (requiredRole && requiredRole !== user?.role) {
        setShowError(`Setor Diferente.`);
        return;
      }
    }

    const o = osList.find(item => item.id === osId);
    if (!o) return;

    let itemLabel = '';
    let isDone = false;
    const stageChecklist = o.checklists[stage].map(item => {
      if (item.id === itemId) {
        itemLabel = item.label;
        isDone = !item.completed;
        return { ...item, completed: isDone };
      }
      return item;
    });

    const newChangeLog: OSChangeLog = {
      id: Math.random().toString(),
      user: user?.name || 'Sistema',
      role: user?.role || UserRole.ADMIN,
      timestamp: new Date().toLocaleString('pt-BR'),
      description: `${isDone ? 'Concluiu' : 'Desmarcou'} o item de checklist "${itemLabel}" no setor de ${stage}`
    };

    const updatedOS: OS = { 
      ...o, 
      checklists: { ...o.checklists, [stage]: stageChecklist },
      changeLogs: [newChangeLog, ...(o.changeLogs || [])]
    };

    saveOSInFirestore(updatedOS);
  };

  const updateOSFields = (id: string, updatedFields: Partial<OS>) => {
    if (!user) return;
    const o = osList.find(item => item.id === id);
    if (!o) return;

    const changeLogs: OSChangeLog[] = [...(o.changeLogs || [])];
    const timestamp = new Date().toLocaleString('pt-BR');
    const descriptions: string[] = [];

    // 1. Check operator names changes
    const stagesMap: Record<string, keyof OS> = {
      [OSStatus.PRE_PRESS]: 'operatorPrePress',
      [OSStatus.PRINTING]: 'operatorPrinting',
      [OSStatus.CUTTING]: 'operatorCutting',
      [OSStatus.FINISHING]: 'operatorFinishing',
      [OSStatus.SHIPPING]: 'operatorShipping'
    };

    Object.entries(stagesMap).forEach(([stage, field]) => {
      if (updatedFields[field] !== undefined && o[field] !== updatedFields[field]) {
        descriptions.push(`Alterou o operador de ${stage} de "${o[field] || 'vazio'}" para "${updatedFields[field] || 'vazio'}"`);
      }
    });

    // 2. Check rework reasons
    if (updatedFields.reworkReasons) {
      Object.entries(updatedFields.reworkReasons).forEach(([stage, reason]) => {
        const oldReason = o.reworkReasons?.[stage] || '';
        if (reason !== oldReason) {
          descriptions.push(`Alterou justificativa de retrabalho em ${stage} para: "${reason}"`);
        }
      });
    }

    // 3. Check rework toggles
    if (updatedFields.reworks) {
      Object.entries(updatedFields.reworks).forEach(([stage, isRework]) => {
        const oldRework = o.reworks?.[stage] || false;
        if (isRework !== oldRework) {
          descriptions.push(`${isRework ? 'Marcou' : 'Desmarcou'} retrabalho no setor de ${stage}`);
        }
      });
    }

    // 4. Check wastes
    if (updatedFields.wastes) {
      Object.entries(updatedFields.wastes).forEach(([stage, qty]) => {
        const oldQty = o.wastes?.[stage] || 0;
        if (qty !== oldQty) {
          const desc = updatedFields.wasteDescriptions?.[stage] || '';
          const descText = desc ? ` (Motivo: "${desc}")` : '';
          descriptions.push(`Registrou desperdício de ${qty} un. no setor de ${stage}${descText}`);
        }
      });
    }

    // 5. Check fields like priority and deliveryDate
    if (updatedFields.priority !== undefined && o.priority !== updatedFields.priority) {
      descriptions.push(`Alterou prioridade de "${o.priority}" para "${updatedFields.priority}"`);
    }
    if (updatedFields.deliveryDate !== undefined && o.deliveryDate !== updatedFields.deliveryDate) {
      descriptions.push(`Alterou data de entrega de "${o.deliveryDate}" para "${updatedFields.deliveryDate}"`);
    }

    if (descriptions.length > 0) {
      descriptions.forEach(desc => {
        changeLogs.unshift({
          id: Math.random().toString(),
          user: user.name,
          role: user.role,
          timestamp,
          description: desc
        });
      });
    }

    const updatedOS: OS = { ...o, ...updatedFields, changeLogs };
    saveOSInFirestore(updatedOS);
  };

  const selectedOS = osList.find(os => os.id === selectedOSId);

  if (!user) {
    if (!selectedLoginRole) {
      return (
        <div className="min-h-screen bg-[#0d0d0d] flex flex-col items-center justify-center p-6 text-white font-sans selection:bg-petrol selection:text-white">
          <div className="w-full max-w-2xl bg-[#161616] rounded-[36px] shadow-2xl p-8 md:p-12 border border-white/10 space-y-10 animate-in fade-in duration-500">
            
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-petrol rounded-[24px] flex items-center justify-center mb-4 shadow-lg shadow-petrol/20">
                <Printer className="text-white w-10 h-10" />
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter leading-none">Opera Tech</h1>
              <p className="text-gray-400 font-bold mt-2 text-xs md:text-sm tracking-widest uppercase">Controle de Produção & Desperdício</p>
            </div>

            <div className="space-y-6">
              <div className="text-center space-y-1">
                <p className="text-xs font-black text-white uppercase tracking-[0.2em]">Selecione seu Setor / Perfil</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Selecione uma etapa para autenticar-se e acessar o painel de controle</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.values(UserRole).map((role) => {
                  let description = '';
                  let badgeColor = '';
                  switch(role) {
                    case UserRole.ADMIN:
                      description = 'Acesso total, relatórios e métricas de produtividade';
                      badgeColor = 'text-petrol bg-teal-500/10 border-petrol/20';
                      break;
                    case UserRole.PRE_PRESS:
                      description = 'Imposição de páginas, ajustes e aprovação de matrizes';
                      badgeColor = 'text-amber-500 bg-amber-500/10 border-amber-500/20';
                      break;
                    case UserRole.PRINTING:
                      description = 'Operação de impressoras digitais e offset';
                      badgeColor = 'text-blue-400 bg-blue-400/10 border-blue-400/20';
                      break;
                    case UserRole.CUTTING:
                      description = 'Guilhotinas, corte eletrônico e precisão industrial';
                      badgeColor = 'text-purple-400 bg-purple-400/10 border-purple-400/20';
                      break;
                    case UserRole.FINISHING:
                      description = 'Grampeamento, dobra, encadernação e espiral';
                      badgeColor = 'text-pink-400 bg-pink-400/10 border-pink-400/20';
                      break;
                    case UserRole.SHIPPING:
                      description = 'Logística, faturamento e expedição de pacotes';
                      badgeColor = 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
                      break;
                  }

                  return (
                    <button
                      key={role}
                      onClick={() => {
                        setSelectedLoginRole(role);
                        setLoginError(null);
                        setUsernameInput('');
                        setPasswordInput('');
                      }}
                      className="flex flex-col items-start text-left p-6 bg-black/40 hover:bg-petrol/10 border border-white/10 hover:border-petrol/50 transition-all rounded-[28px] group shadow-sm active:scale-98"
                    >
                      <div className="w-full flex items-center justify-between">
                        <span className={`px-2.5 py-1 text-[9px] font-black uppercase rounded-lg border ${badgeColor}`}>
                          {role === UserRole.ADMIN ? 'Gestão' : 'Setor de Produção'}
                        </span>
                        <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
                      </div>
                      <h3 className="font-black text-white uppercase text-base tracking-tight mt-3 group-hover:text-petrol transition-colors">
                        {role}
                      </h3>
                      <p className="text-gray-400 text-[10px] font-bold mt-1 group-hover:text-gray-300 leading-normal">
                        {description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      );
    } else {
      const sectorTitle = selectedLoginRole;
      let sectorColorClass = 'text-petrol';
      let sectorBadgeText = '';
      let sectorTestUsers: Array<{username: string, name: string, password?: string}> = [];

      switch(selectedLoginRole) {
        case UserRole.ADMIN:
          sectorColorClass = 'text-petrol';
          sectorBadgeText = 'Administração';
          sectorTestUsers = OPERATORS_LIST.filter(u => u.role === UserRole.ADMIN);
          break;
        case UserRole.PRE_PRESS:
          sectorColorClass = 'text-amber-500';
          sectorBadgeText = 'Pré-impressão';
          sectorTestUsers = OPERATORS_LIST.filter(u => u.role === UserRole.PRE_PRESS);
          break;
        case UserRole.PRINTING:
          sectorColorClass = 'text-blue-400';
          sectorBadgeText = 'Impressão';
          sectorTestUsers = OPERATORS_LIST.filter(u => u.role === UserRole.PRINTING);
          break;
        case UserRole.CUTTING:
          sectorColorClass = 'text-purple-400';
          sectorBadgeText = 'Corte';
          sectorTestUsers = OPERATORS_LIST.filter(u => u.role === UserRole.CUTTING);
          break;
        case UserRole.FINISHING:
          sectorColorClass = 'text-pink-400';
          sectorBadgeText = 'Acabamento';
          sectorTestUsers = OPERATORS_LIST.filter(u => u.role === UserRole.FINISHING);
          break;
        case UserRole.SHIPPING:
          sectorColorClass = 'text-emerald-400';
          sectorBadgeText = 'Expedição';
          sectorTestUsers = OPERATORS_LIST.filter(u => u.role === UserRole.SHIPPING);
          break;
      }

      return (
        <div className="min-h-screen bg-[#0d0d0d] flex flex-col items-center justify-center p-6 text-white font-sans selection:bg-petrol selection:text-white">
          <div className="w-full max-w-md bg-[#161616] rounded-[36px] shadow-2xl p-8 border border-white/10 space-y-8 animate-in fade-in duration-500">
            
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-white/5 rounded-[20px] flex items-center justify-center mb-4 shadow-inner border border-white/10">
                <Lock className={`w-8 h-8 ${sectorColorClass}`} />
              </div>
              <span className={`px-2.5 py-0.5 text-[8px] font-black uppercase tracking-wider rounded-md bg-white/5 border border-white/10 ${sectorColorClass}`}>
                {sectorBadgeText}
              </span>
              <h1 className="text-2xl font-black text-white uppercase tracking-tighter leading-none mt-2">
                Acesso Restrito
              </h1>
              <p className="text-gray-400 font-bold mt-1.5 text-[11px] tracking-widest uppercase">
                Acessando Setor: <strong className={sectorColorClass}>{sectorTitle}</strong>
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-5">
              {loginError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl flex items-start gap-3 text-xs font-bold uppercase tracking-wider animate-in shake duration-300">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">
                  Nome de Usuário
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-500">
                    <UserIcon className="w-5 h-5" />
                  </span>
                  <input
                    required
                    type="text"
                    placeholder="Ex: ana, carlos, admin..."
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-black/40 border border-white/10 text-white font-bold rounded-2xl focus:border-petrol focus:bg-black outline-none transition-all placeholder:text-gray-600 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">
                  Senha de Acesso
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-500">
                    <Lock className="w-5 h-5" />
                  </span>
                  <input
                    required
                    type="password"
                    placeholder="Digite sua senha..."
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-black/40 border border-white/10 text-white font-bold rounded-2xl focus:border-petrol focus:bg-black outline-none transition-all placeholder:text-gray-600 text-xs"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedLoginRole(null);
                    setLoginError(null);
                    setUsernameInput('');
                    setPasswordInput('');
                  }}
                  className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all border border-white/5 active:scale-98"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  className="flex-[2] py-4 bg-petrol hover:bg-teal-600 active:scale-98 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all shadow-lg shadow-petrol/20 flex items-center justify-center gap-2"
                >
                  Entrar
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>

          </div>
        </div>
      );
    }
  }

  const navItems = [
    { icon: List, label: 'Painel', view: 'HOME' },
    ...(user?.role === UserRole.ADMIN ? [
      { icon: Trello, label: 'Kanban', view: 'KANBAN' }
    ] : []),
    ...(user?.role === UserRole.ADMIN ? [{ icon: LayoutDashboard, label: 'Métricas', view: 'DASHBOARD' }] : []),
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-100">
      <div className="md:hidden bg-petrol text-white p-4 flex justify-between items-center sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-2">
           <Printer className="w-6 h-6" />
           <span className="font-black text-lg uppercase tracking-tight">Opera Tech</span>
        </div>
        <button onClick={logout} className="p-2 bg-white/10 rounded-full">
           <LogOut className="w-5 h-5" />
        </button>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 md:relative md:w-20 lg:w-64 bg-graphite text-white flex md:flex-col justify-around md:justify-start items-center p-2 md:p-6 z-50 gap-2 md:gap-8 shadow-2xl md:shadow-none">
        <div className="hidden md:flex flex-col items-center lg:items-start lg:w-full mb-10">
          <div className="w-12 h-12 bg-petrol rounded-xl flex items-center justify-center mb-2 shadow-lg">
            <Printer className="w-7 h-7 text-white" />
          </div>
          <h2 className="hidden lg:block text-xl font-black tracking-tight uppercase text-white">Opera Tech</h2>
        </div>

        {navItems.map((item) => (
          <button
            key={item.view}
            onClick={() => {
              if (activeTaskRef.current) {
                registerAbandonment(activeTaskRef.current.osId, activeTaskRef.current.stage);
                activeTaskRef.current = null;
              }
              setView(item.view as ViewState);
            }}
            className={`flex flex-col md:flex-row items-center gap-1 md:gap-4 p-3 md:p-4 rounded-2xl w-full transition-all ${
              view === item.view ? 'bg-petrol text-white shadow-lg' : 'text-gray-400 hover:bg-white/5'
            }`}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-[10px] md:text-sm font-black lg:block hidden uppercase tracking-widest">{item.label}</span>
          </button>
        ))}

        <div className="hidden md:flex flex-col mt-auto w-full border-t border-white/10 pt-6">
          <button onClick={logout} className="flex items-center gap-4 p-4 text-red-400 hover:bg-red-400/10 rounded-2xl w-full transition-all group">
            <LogOut className="w-6 h-6 group-hover:scale-110 transition-transform" />
            <span className="text-sm font-black lg:block hidden uppercase">Sair</span>
          </button>
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto pb-24 md:pb-6 p-4 md:p-8 lg:p-12">
        {showError && (
          <div className="mb-6 bg-red-50 border-l-[6px] border-red-600 p-6 rounded-r-3xl shadow-xl flex items-start gap-4 animate-in slide-in-from-top duration-300">
            <AlertCircle className="text-red-600 w-8 h-8 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-red-900 font-black uppercase text-sm tracking-widest">Aviso do Sistema</p>
              <p className="text-black font-black text-sm">{showError}</p>
            </div>
            <button onClick={() => setShowError(null)} className="text-red-600 font-black hover:bg-red-100 p-2 rounded-xl transition-colors">✕</button>
          </div>
        )}

        {view === 'HOME' && <HomeView osList={osList} setView={setView} onOSClick={handleOSAccess} user={user} />}
        {view === 'NEW_OS' && <NewOSView onSubmit={addOS} onCancel={() => setView('HOME')} />}
        {view === 'DETAILS' && selectedOS && (
          <DetailsView 
            os={selectedOS} 
            user={user} 
            onUpdate={updateOSStatus} 
            onToggleCheck={toggleChecklistItem} 
            onAddComment={addComment}
            onUpdateFields={updateOSFields}
            onBack={() => { 
              if (activeTaskRef.current) {
                registerAbandonment(activeTaskRef.current.osId, activeTaskRef.current.stage);
                activeTaskRef.current = null;
              }
              setView('HOME'); 
              window.history.replaceState({}, '', window.location.pathname); 
            }} 
          />
        )}
        {view === 'KANBAN' && <KanbanView osList={osList} user={user} onAddComment={addComment} onOSClick={handleOSAccess} setView={setView} />}
        {view === 'DASHBOARD' && <DashboardView osList={osList} alerts={alerts} user={user} onExportBackup={handleExportBackup} />}
      </main>

      {view === 'HOME' && user?.role === UserRole.ADMIN && (
        <button onClick={() => setView('NEW_OS')} className="fixed bottom-24 right-6 md:bottom-10 md:right-10 w-20 h-20 bg-petrol text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40 group border-[6px] border-white">
          <Plus className="w-10 h-10 group-hover:rotate-90 transition-transform" />
        </button>
      )}
    </div>
  );
};

// --- View Components ---

const HomeView: React.FC<{ osList: OS[], setView: (v: ViewState) => void, onOSClick: (id: string) => void, user: User }> = ({ osList, setView, onOSClick, user }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase().trim();
    return osList.filter(os => 
      os.id.toLowerCase().includes(query) || 
      os.customerName.toLowerCase().includes(query) ||
      (os.productType && os.productType.toLowerCase().includes(query))
    );
  }, [osList, searchQuery]);

  const filteredOSList = useMemo(() => {
    if (user.role === UserRole.ADMIN) {
      return osList;
    }
    return osList.filter(os => os.currentStatus === (user.role as unknown as OSStatus));
  }, [osList, user.role]);

  const isToday = (timestampStr: string) => {
    if (!timestampStr) return false;
    const todayStr = new Date().toLocaleDateString('pt-BR');
    if (timestampStr.includes('/')) {
      const datePart = timestampStr.split(',')[0].trim();
      return datePart === todayStr;
    }
    if (timestampStr.includes('-')) {
      const [y, m, d] = timestampStr.split('T')[0].split('-');
      const formatted = `${d}/${m}/${y}`;
      return formatted === todayStr;
    }
    return false;
  };

  // Logs for today from this user (FIM means they finalized the stage)
  const myLoggedToday = osList.filter(o => 
    o.logs.some(l => l.user === user.name && l.action === 'FIM' && isToday(l.timestamp))
  );
  
  const piecesProcessedToday = myLoggedToday.reduce((sum, o) => sum + o.quantity, 0);
  const tasksProcessedToday = myLoggedToday.length;

  // Total waste registered by this user
  const totalWasteRegistered = osList.reduce((sum, o) => {
    let osWaste = 0;
    if (o.wastes && o.wasteOperators) {
      Object.entries(o.wasteOperators).forEach(([stage, opName]) => {
        if (opName === user.name) {
          osWaste += o.wastes?.[stage] || 0;
        }
      });
    }
    return sum + osWaste;
  }, 0);

  const lateOSList = useMemo(() => {
    return filteredOSList.filter(os => {
      if (!os.deliveryDate) return false;
      if (os.currentStatus === OSStatus.COMPLETED) return false;
      const parts = os.deliveryDate.split('-');
      if (parts.length !== 3) return false;
      const delivery = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]), 23, 59, 59);
      return delivery < new Date();
    });
  }, [filteredOSList]);

  const getDaysOverdue = (deliveryDateStr: string) => {
    if (!deliveryDateStr) return 0;
    const parts = deliveryDateStr.split('-');
    if (parts.length !== 3) return 0;
    const delivery = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]), 23, 59, 59);
    const diffTime = new Date().getTime() - delivery.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Barra de Pesquisa de Rastreamento Global */}
      <section className="bg-white rounded-[40px] p-8 border border-gray-100 shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-xl font-black text-black uppercase tracking-tight">Rastreamento Global de Lotes</h3>
            <p className="text-[10px] text-teal-600 font-black uppercase tracking-widest">Digite o número da OS ou nome do cliente para localizar instantaneamente</p>
          </div>
          <div className="relative flex-1 max-w-xl">
            <span className="absolute inset-y-0 left-0 flex items-center pl-6 pointer-events-none">
              <Search className="h-6 w-6 text-gray-400" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ex: 1002 ou SENAI..."
              className="w-full pl-16 pr-12 py-5 bg-gray-50 border-2 border-transparent text-black font-black uppercase rounded-3xl focus:border-petrol focus:bg-white outline-none transition-all text-sm placeholder:text-gray-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 flex items-center pr-6 text-gray-400 hover:text-black font-black"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {searchQuery.trim() && (
          <div className="mt-8 border-t border-gray-100 pt-6 space-y-6">
            <div className="flex justify-between items-center pb-2">
              <span className="text-[10px] font-black text-teal-600 uppercase tracking-widest">
                Resultado do Rastreamento ({searchResults.length})
              </span>
            </div>

            {searchResults.length === 0 ? (
              <div className="p-8 bg-gray-50 rounded-3xl border border-gray-100 text-center text-gray-400 font-bold uppercase text-xs">
                Nenhuma Ordem de Serviço encontrada para "{searchQuery}"
              </div>
            ) : (
              <div className="space-y-6">
                {searchResults.map((os) => {
                  const stages = [
                    { status: OSStatus.PRE_PRESS, label: 'Pré-Impressão', op: os.operatorPrePress },
                    { status: OSStatus.PRINTING, label: 'Impressão', op: os.operatorPrinting },
                    { status: OSStatus.CUTTING, label: 'Corte', op: os.operatorCutting },
                    { status: OSStatus.FINISHING, label: 'Acabamento', op: os.operatorFinishing },
                    { status: OSStatus.SHIPPING, label: 'Expedição', op: os.operatorShipping },
                    { status: OSStatus.COMPLETED, label: 'Concluido', op: null }
                  ];

                  return (
                    <div
                      key={os.id}
                      onClick={() => onOSClick(os.id)}
                      className="p-6 bg-gray-50 hover:bg-gray-100/70 border border-gray-100 rounded-[32px] transition-all cursor-pointer space-y-4 group active:scale-[0.99]"
                    >
                      <div className="flex justify-between items-center gap-4">
                        <div>
                          <span className="text-[8px] font-black text-gray-400 uppercase tracking-wider block">ID do Lote</span>
                          <span className="text-lg font-black text-black uppercase tracking-tighter group-hover:text-teal-600 transition-colors">#{os.id}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[8px] font-black text-gray-400 uppercase tracking-wider block">Cliente / Produto</span>
                          <span className="text-xs font-black text-black uppercase">{os.customerName}</span>
                          <span className="text-[10px] text-gray-500 font-bold uppercase ml-2">({os.productType})</span>
                        </div>
                      </div>

                      {/* Progresso com destaque do setor atual do Kanban */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-2">
                        {stages.map((st) => {
                          const isCurrent = os.currentStatus === st.status;
                          const isPast = STAGES_ORDER.indexOf(os.currentStatus) > STAGES_ORDER.indexOf(st.status as unknown as OSStatus) || os.currentStatus === OSStatus.COMPLETED;

                          let colBg = 'bg-white text-gray-400 border border-gray-150';
                          if (isCurrent) {
                            colBg = 'bg-teal-600 text-white border-2 border-black shadow-md ring-2 ring-teal-100 animate-pulse';
                          } else if (isPast) {
                            colBg = 'bg-teal-50 text-teal-800 border border-teal-200';
                          }

                          return (
                            <div key={st.status} className={`p-3 rounded-xl flex flex-col justify-between min-h-[70px] transition-all ${colBg}`}>
                              <div>
                                <span className="block text-[8px] font-black uppercase tracking-wider leading-none">
                                  {st.label === 'Concluido' ? 'Concluído' : st.label}
                                </span>
                                {isCurrent && (
                                  <span className="inline-block mt-1 px-1 bg-black text-white text-[6px] font-black uppercase rounded">
                                    Setor Atual
                                  </span>
                                )}
                              </div>
                              <span className="block text-[8px] font-bold uppercase tracking-tight mt-1 truncate">
                                {st.op ? `Op: ${st.op}` : (st.status !== OSStatus.COMPLETED ? 'Sem op' : '')}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Alerta de Ordens de Serviço Atrasadas */}
      {lateOSList.length > 0 && (
        <section className="bg-red-50 border-2 border-red-200 rounded-[40px] p-8 md:p-10 shadow-xl space-y-6 relative overflow-hidden animate-in slide-in-from-top duration-500">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-100/50 rounded-bl-[120px] -z-0 flex items-center justify-center pt-3 pl-6">
            <AlertCircle className="w-12 h-12 text-red-600/20" />
          </div>
          
          <div className="flex items-start gap-4 relative z-10">
            <div className="p-4 bg-red-600 rounded-3xl text-white shadow-lg animate-bounce">
              <AlertCircle className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-red-800 uppercase tracking-tighter leading-none">
                ATENÇÃO: PRAZO DE ENTREGA VENCIDO
              </h3>
              <p className="text-[10px] text-red-600 font-black uppercase tracking-widest mt-1">
                Existe(m) {lateOSList.length} O.S. ativa(s) que ultrapassou(aram) a data limite acordada!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2 relative z-10">
            {lateOSList.map((os) => {
              const days = getDaysOverdue(os.deliveryDate);
              return (
                <div 
                  key={os.id}
                  onClick={() => onOSClick(os.id)}
                  className="bg-white hover:bg-red-50/50 border border-red-200/60 rounded-[32px] p-6 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group active:scale-98"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="px-3 py-1 bg-red-100 text-red-800 text-[9px] font-black uppercase rounded-lg">
                        {days} {days === 1 ? 'Dia' : 'Dias'} Atrasado
                      </span>
                      <span className="text-[10px] font-black text-gray-400">#{os.id}</span>
                    </div>
                    <div>
                      <h4 className="text-base font-black text-black group-hover:text-red-700 transition-colors uppercase leading-tight truncate">
                        {os.customerName}
                      </h4>
                      <p className="text-[11px] font-black text-gray-500 uppercase mt-1">
                        {os.productType}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-red-100/60 flex items-center justify-between text-[10px] font-black uppercase">
                    <div className="space-y-0.5">
                      <span className="text-gray-400 block text-[9px]">Setor Atual:</span>
                      <span className="text-red-700">{os.currentStatus}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-gray-400 block text-[9px]">Prazo:</span>
                      <span className="text-black">{os.deliveryDate.split('-').reverse().join('/')}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Bloco de Acompanhamento Individual para Operadores */}
      {user.role !== UserRole.ADMIN && (
        <section className="bg-white rounded-[48px] p-10 border border-gray-100 shadow-xl space-y-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-teal-100 rounded-2xl"><Target className="text-petrol w-6 h-6" /></div>
            <div>
              <h3 className="text-2xl font-black text-black uppercase tracking-tighter leading-none">Meu Desempenho</h3>
              <p className="text-[10px] text-petrol font-black uppercase tracking-widest mt-1">Acompanhamento Individual de performance</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
            {/* Produtividade do Dia */}
            <div className="p-8 bg-gray-50 rounded-[32px] border border-gray-100 flex items-center gap-6">
              <div className="p-5 bg-teal-50 rounded-2xl text-petrol"><TrendingUp className="w-8 h-8" /></div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Minha Produtividade Hoje</p>
                <p className="text-3xl font-black text-black">{piecesProcessedToday.toLocaleString('pt-BR')} <span className="text-sm font-black text-gray-400 uppercase">peças</span></p>
                <p className="text-[10px] text-gray-500 font-bold uppercase mt-1">Soma das tiragens finalizadas por você hoje ({tasksProcessedToday} {tasksProcessedToday === 1 ? 'lote' : 'lotes'})</p>
              </div>
            </div>

            {/* Desperdício Registrado */}
            <div className="p-8 bg-gray-50 rounded-[32px] border border-gray-100 flex items-center gap-6">
              <div className="p-5 bg-red-50 rounded-2xl text-red-600"><AlertCircle className="w-8 h-8" /></div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Desperdício Registrado</p>
                <p className="text-3xl font-black text-red-600">{totalWasteRegistered.toLocaleString('pt-BR')} <span className="text-sm font-black text-gray-400 uppercase">peças</span></p>
                <p className="text-[10px] text-gray-500 font-bold uppercase mt-1">Total acumulado de perdas reportadas por você</p>
              </div>
            </div>
          </div>
        </section>
      )}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-5xl font-black text-black tracking-tighter uppercase leading-none">Visão Operacional</h1>
          <p className="text-black font-black mt-2 opacity-100 uppercase text-xs tracking-[0.3em]">Ordens de Serviço em Aberto</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          {user.role === UserRole.ADMIN && (
            <button onClick={() => setView('NEW_OS')} className="bg-petrol text-white px-8 py-5 rounded-[24px] font-black uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all border-b-4 border-black/20 flex items-center gap-3">
              <Plus className="w-6 h-6" /> Abrir Trabalho
            </button>
          )}

          <div className="flex items-center gap-4 bg-white p-4 rounded-[28px] shadow-sm border border-gray-100">
             <div className="px-6 py-2 border-r border-gray-100 flex flex-col items-center">
               <span className="text-[10px] font-black text-black uppercase tracking-widest mb-1">Processando</span>
               <span className="text-3xl font-black text-petrol leading-none">{filteredOSList.filter(o => o.currentStatus !== OSStatus.COMPLETED).length}</span>
             </div>
             <div className="px-6 py-2 flex flex-col items-center">
               <span className="text-[10px] font-black text-black uppercase tracking-widest mb-1">Hoje</span>
               <span className="text-3xl font-black text-black leading-none">{filteredOSList.filter(o => o.entryDate === new Date().toISOString().split('T')[0]).length}</span>
             </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredOSList.map((os) => {
          const isLate = new Date(os.deliveryDate) < new Date() && os.currentStatus !== OSStatus.COMPLETED;
          const statusColor = isLate ? 'border-red-600' : 'border-emerald-500';

          return (
            <div key={os.id} onClick={() => onOSClick(os.id)} className={`group bg-white rounded-[40px] p-10 shadow-sm border-2 ${statusColor} hover:shadow-2xl transition-all cursor-pointer relative active:scale-[0.98] overflow-hidden`}>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="text-[10px] font-black tracking-widest text-black uppercase leading-none block mb-1">Protocolo</span>
                  <h3 className="text-3xl font-black text-black leading-tight tracking-tighter uppercase">{os.id}</h3>
                </div>
              </div>

              <div className="space-y-2 mb-10">
                <p className="text-lg font-black text-black truncate uppercase tracking-tight">{os.customerName}</p>
                <div className="flex flex-wrap gap-2">
                  <span className="text-[11px] text-black font-black bg-gray-100 px-3 py-1.5 rounded-xl border border-gray-200 uppercase">{os.productType}</span>
                </div>
              </div>

              <div className="pt-8 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <div className="w-3.5 h-3.5 rounded-full bg-petrol animate-pulse" />
                   <span className="text-xs font-black text-petrol uppercase tracking-[0.2em]">{os.currentStatus}</span>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-black transition-all" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const NewOSView: React.FC<{ onSubmit: (os: any) => void, onCancel: () => void }> = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    customerName: '',
    productType: '',
    quantity: 100,
    entryDate: new Date().toISOString().split('T')[0],
    deliveryDate: '',
    priority: 'MEDIA',
    observations: '',
    operatorPrePress: '',
    operatorPrinting: '',
    operatorCutting: '',
    isRework: false,
    reworkReason: '',
    startTime: '',
    endTime: ''
  });

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-[56px] shadow-2xl p-12 animate-in slide-in-from-bottom duration-500 border border-gray-100">
      <div className="flex items-center gap-6 mb-12">
        <div className="p-4 bg-petrol rounded-3xl shadow-xl"><Briefcase className="w-10 h-10 text-white" /></div>
        <h2 className="text-4xl font-black text-black uppercase tracking-tighter leading-none">Cadastrar O.S.</h2>
      </div>
      
      <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData); }} className="space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-3">
            <label className="text-xs font-black text-black uppercase tracking-[0.2em] px-2 block">Cliente</label>
            <input required type="text" value={formData.customerName} onChange={e => setFormData({...formData, customerName: e.target.value})} className="w-full p-6 bg-gray-50 border-2 border-transparent text-black font-black rounded-3xl focus:border-petrol focus:bg-white outline-none transition-all" placeholder="Empresa..." />
          </div>
          <div className="space-y-3">
            <label className="text-xs font-black text-black uppercase tracking-[0.2em] px-2 block">Produto</label>
            <input required type="text" value={formData.productType} onChange={e => setFormData({...formData, productType: e.target.value})} className="w-full p-6 bg-gray-50 border-2 border-transparent text-black font-black rounded-3xl focus:border-petrol focus:bg-white outline-none transition-all" placeholder="Item..." />
          </div>
          <div className="space-y-3">
            <label className="text-xs font-black text-black uppercase tracking-[0.2em] px-2 block">Tiragem (Quantidade de Peças)</label>
            <input required type="number" value={formData.quantity} onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 0})} className="w-full p-6 bg-gray-50 border-2 border-transparent text-black font-black rounded-3xl focus:border-petrol focus:bg-white outline-none transition-all" />
          </div>
          <div className="space-y-3">
            <label className="text-xs font-black text-black uppercase tracking-[0.2em] px-2 block">Data Final</label>
            <input required type="date" value={formData.deliveryDate} onChange={e => setFormData({...formData, deliveryDate: e.target.value})} className="w-full p-6 bg-gray-50 border-2 border-transparent text-black font-black rounded-3xl focus:border-petrol focus:bg-white outline-none transition-all" />
          </div>
        </div>

        {/* Seção de Operadores */}
        <div className="border-t border-gray-100 pt-8 space-y-6">
          <p className="text-sm font-black text-petrol uppercase tracking-[0.2em] px-2">Responsáveis / Operadores por Setor (Opcional)</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-black uppercase tracking-widest px-2 block">Pré-impressão</label>
              <input type="text" value={formData.operatorPrePress} onChange={e => setFormData({...formData, operatorPrePress: e.target.value})} className="w-full p-5 bg-gray-50 border-2 border-transparent text-black font-black rounded-2xl focus:border-petrol focus:bg-white outline-none transition-all text-xs" placeholder="Nome do operador..." />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-black uppercase tracking-widest px-2 block">Impressão</label>
              <input type="text" value={formData.operatorPrinting} onChange={e => setFormData({...formData, operatorPrinting: e.target.value})} className="w-full p-5 bg-gray-50 border-2 border-transparent text-black font-black rounded-2xl focus:border-petrol focus:bg-white outline-none transition-all text-xs" placeholder="Nome do operador..." />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-black uppercase tracking-widest px-2 block">Corte</label>
              <input type="text" value={formData.operatorCutting} onChange={e => setFormData({...formData, operatorCutting: e.target.value})} className="w-full p-5 bg-gray-50 border-2 border-transparent text-black font-black rounded-2xl focus:border-petrol focus:bg-white outline-none transition-all text-xs" placeholder="Nome do operador..." />
            </div>
          </div>
        </div>

        {/* Seção de Datas Globais */}
        <div className="border-t border-gray-100 pt-8">
          <div className="bg-gray-50 p-6 rounded-[32px] border border-gray-100 space-y-5">
            <p className="text-xs font-black text-black uppercase tracking-widest block">Tempos Globais de Produção (Opcional)</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest block">Início da Produção</label>
                <input type="datetime-local" value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} className="w-full p-4 bg-white border-2 border-transparent text-black font-black rounded-2xl focus:border-petrol outline-none transition-all text-xs" />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest block">Término da Produção</label>
                <input type="datetime-local" value={formData.endTime} onChange={e => setFormData({...formData, endTime: e.target.value})} className="w-full p-4 bg-white border-2 border-transparent text-black font-black rounded-2xl focus:border-petrol outline-none transition-all text-xs" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-xs font-black text-black uppercase tracking-[0.2em] px-2 block">Observações Críticas</label>
          <textarea rows={4} value={formData.observations} onChange={e => setFormData({...formData, observations: e.target.value})} className="w-full p-6 bg-gray-50 border-2 border-transparent text-black font-black rounded-3xl focus:border-petrol focus:bg-white outline-none transition-all resize-none" placeholder="Detalhes técnicos..."></textarea>
        </div>

        <div className="flex gap-8 pt-6">
          <button type="button" onClick={onCancel} className="flex-1 p-6 bg-gray-100 text-black font-black rounded-3xl uppercase tracking-widest text-xs">Descartar</button>
          <button type="submit" className="flex-1 p-6 bg-petrol text-white font-black rounded-3xl shadow-2xl uppercase tracking-[0.2em] text-xs">Gravar O.S.</button>
        </div>
      </form>
    </div>
  );
};

const DetailsView: React.FC<{ 
  os: OS, 
  user: User, 
  onUpdate: (id: string, step: OSStatus, action: 'INICIO' | 'FIM') => void, 
  onToggleCheck: (osId: string, stage: OSStatus, itemId: string) => void,
  onAddComment: (osId: string, text: string) => void,
  onUpdateFields?: (id: string, updatedFields: Partial<OS>) => void,
  onBack: () => void
}> = ({ os, user, onUpdate, onToggleCheck, onAddComment, onUpdateFields, onBack }) => {
  const [newComment, setNewComment] = useState('');
  const [wasteInputs, setWasteInputs] = useState<Record<string, string>>({});
  const [wasteDescInputs, setWasteDescInputs] = useState<Record<string, string>>({});
  
  // Local states for operators and rework reasons per sector
  const [opState, setOpState] = useState<Record<string, string>>({
    [OSStatus.PRE_PRESS]: os.operatorPrePress || '',
    [OSStatus.PRINTING]: os.operatorPrinting || '',
    [OSStatus.CUTTING]: os.operatorCutting || '',
    [OSStatus.FINISHING]: os.operatorFinishing || '',
    [OSStatus.SHIPPING]: os.operatorShipping || '',
  });

  const [reworkReasonState, setReworkReasonState] = useState<Record<string, string>>({
    [OSStatus.PRE_PRESS]: os.reworkReasons?.[OSStatus.PRE_PRESS] || '',
    [OSStatus.PRINTING]: os.reworkReasons?.[OSStatus.PRINTING] || '',
    [OSStatus.CUTTING]: os.reworkReasons?.[OSStatus.CUTTING] || '',
    [OSStatus.FINISHING]: os.reworkReasons?.[OSStatus.FINISHING] || '',
    [OSStatus.SHIPPING]: os.reworkReasons?.[OSStatus.SHIPPING] || '',
  });

  // Keep state synchronized with external updates
  useEffect(() => {
    setOpState({
      [OSStatus.PRE_PRESS]: os.operatorPrePress || '',
      [OSStatus.PRINTING]: os.operatorPrinting || '',
      [OSStatus.CUTTING]: os.operatorCutting || '',
      [OSStatus.FINISHING]: os.operatorFinishing || '',
      [OSStatus.SHIPPING]: os.operatorShipping || '',
    });
    setReworkReasonState({
      [OSStatus.PRE_PRESS]: os.reworkReasons?.[OSStatus.PRE_PRESS] || '',
      [OSStatus.PRINTING]: os.reworkReasons?.[OSStatus.PRINTING] || '',
      [OSStatus.CUTTING]: os.reworkReasons?.[OSStatus.CUTTING] || '',
      [OSStatus.FINISHING]: os.reworkReasons?.[OSStatus.FINISHING] || '',
      [OSStatus.SHIPPING]: os.reworkReasons?.[OSStatus.SHIPPING] || '',
    });
  }, [os]);

  const STAGES = [
    OSStatus.PRE_PRESS,
    OSStatus.PRINTING,
    OSStatus.CUTTING,
    OSStatus.FINISHING,
    OSStatus.SHIPPING
  ];

  const getRequiredRole = (status: OSStatus): UserRole | null => {
    const map: Partial<Record<OSStatus, UserRole>> = {
      [OSStatus.PRE_PRESS]: UserRole.PRE_PRESS,
      [OSStatus.PRINTING]: UserRole.PRINTING,
      [OSStatus.CUTTING]: UserRole.CUTTING,
      [OSStatus.FINISHING]: UserRole.FINISHING,
      [OSStatus.SHIPPING]: UserRole.SHIPPING,
    };
    return map[status] || null;
  };

  const getStageOperatorName = (stage: OSStatus): string => {
    const map: Record<OSStatus, keyof OS> = {
      [OSStatus.PRE_PRESS]: 'operatorPrePress',
      [OSStatus.PRINTING]: 'operatorPrinting',
      [OSStatus.CUTTING]: 'operatorCutting',
      [OSStatus.FINISHING]: 'operatorFinishing',
      [OSStatus.SHIPPING]: 'operatorShipping',
    };
    const key = map[stage];
    return (os[key] as string) || '';
  };

  const isCompleted = os.currentStatus === OSStatus.COMPLETED;

  const handleSaveSectorData = (stage: OSStatus) => {
    if (!onUpdateFields) return;
    
    const operatorFieldNameMap: Record<string, keyof OS> = {
      [OSStatus.PRE_PRESS]: 'operatorPrePress',
      [OSStatus.PRINTING]: 'operatorPrinting',
      [OSStatus.CUTTING]: 'operatorCutting',
      [OSStatus.FINISHING]: 'operatorFinishing',
      [OSStatus.SHIPPING]: 'operatorShipping'
    };
    
    const fieldName = operatorFieldNameMap[stage];
    const updatedReasons = { ...(os.reworkReasons || {}), [stage]: reworkReasonState[stage] || '' };
    
    onUpdateFields(os.id, {
      [fieldName]: opState[stage],
      reworkReasons: updatedReasons
    });
  };

  const handleToggleSectorRework = (stage: OSStatus, checked: boolean) => {
    if (!onUpdateFields) return;
    const currentReworks = os.reworks || {};
    const newReworks = { ...currentReworks, [stage]: checked };
    onUpdateFields(os.id, { reworks: newReworks });
  };

  const handleSaveWasteForSector = (stage: OSStatus) => {
    const inputVal = wasteInputs[stage] || '';
    const val = parseInt(inputVal, 10);
    if (isNaN(val) || val < 0) return;
    
    const descVal = wasteDescInputs[stage] || '';
    
    const currentWastes = os.wastes || {};
    const newWastes = { ...currentWastes, [stage]: val };
    
    const currentWasteOp = os.wasteOperators || {};
    const newWasteOp = { ...currentWasteOp, [stage]: user.name };

    const currentWasteDesc = os.wasteDescriptions || {};
    const newWasteDesc = { ...currentWasteDesc, [stage]: descVal };

    if (onUpdateFields) {
      onUpdateFields(os.id, { 
        wastes: newWastes,
        wasteOperators: newWasteOp,
        wasteDescriptions: newWasteDesc
      });
    }
    setWasteInputs(prev => ({ ...prev, [stage]: '' }));
    setWasteDescInputs(prev => ({ ...prev, [stage]: '' }));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in duration-500 pb-20">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="p-4 bg-white shadow-sm border border-gray-100 rounded-2xl hover:bg-gray-50 transition-all text-black">
            <ArrowRight className="w-6 h-6 rotate-180" />
          </button>
          <h2 className="text-4xl font-black text-black tracking-tighter uppercase leading-none">{os.id}</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          
          {/* Main Card with active stage and volume */}
          <div className="bg-white rounded-[48px] shadow-xl overflow-hidden border border-gray-100">
            <div className={`p-10 text-white flex justify-between items-center ${isCompleted ? 'bg-emerald-600' : 'bg-petrol'}`}>
              <div>
                <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.4em] mb-2">Etapa Industrial Ativa</p>
                <h3 className="text-4xl font-black uppercase tracking-tighter leading-none">{os.currentStatus}</h3>
              </div>
              <div className="p-5 bg-white/20 rounded-[32px]">
                {isCompleted ? <CheckCircle2 className="w-12 h-12" /> : <Clock className="w-12 h-12" />}
              </div>
            </div>
            
            <div className="p-12 grid grid-cols-1 md:grid-cols-3 gap-12 text-black">
              <div><p className="text-[10px] font-black uppercase tracking-widest mb-2">Empresa</p><p className="font-black text-xl uppercase tracking-tighter leading-tight">{os.customerName}</p></div>
              <div><p className="text-[10px] font-black uppercase tracking-widest mb-2">Item</p><p className="font-black text-xl uppercase tracking-tighter leading-tight">{os.productType}</p></div>
              <div><p className="text-[10px] font-black uppercase tracking-widest mb-2">Volume</p><p className="font-black text-xl tracking-tighter">{os.quantity.toLocaleString('pt-BR')} UN (Peças)</p></div>
            </div>
          </div>

          {/* Render Sector Cards with strict access isolation */}
          <div className="space-y-8">
            <div className="flex flex-col gap-2">
              <h3 className="text-3xl font-black text-black uppercase tracking-tighter flex items-center gap-3">
                <ShieldCheck className="w-8 h-8 text-petrol" /> Isolamento Geral de Setores
              </h3>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                Verificação ativa de credenciais e permissões exclusivas de processamento
              </p>
            </div>

            {STAGES.map((stage) => {
              const stageRole = getRequiredRole(stage);
              const isAuthorizedForStage = user.role === UserRole.ADMIN || user.role === stageRole;
              const isActive = os.currentStatus === stage;
              
              const stageChecklist = os.checklists[stage] || [];
              const allChecked = stageChecklist.every(item => item.completed);
              const isStarted = os.logs.some(l => l.step === stage && l.action === 'INICIO');
              const hasSectorRework = os.reworks?.[stage] || false;
              const sectorReworkReason = os.reworkReasons?.[stage] || '';

              // Find if this stage is completed in chronological flow
              const currentStatusIndex = STAGES.indexOf(os.currentStatus);
              const currentStageIndex = STAGES.indexOf(stage);
              const isStageCompleted = isCompleted || (currentStatusIndex !== -1 && currentStageIndex < currentStatusIndex);

              return (
                <div 
                  key={stage} 
                  className={`bg-white rounded-[40px] shadow-lg border transition-all overflow-hidden ${
                    isActive ? 'border-petrol ring-2 ring-petrol/20' : 'border-gray-100'
                  }`}
                >
                  {/* Card Header & Status Info */}
                  <div className={`p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                    isActive ? 'bg-petrol/5' : isStageCompleted ? 'bg-emerald-50/20' : 'bg-gray-50/50'
                  }`}>
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-2xl ${
                        isActive ? 'bg-petrol text-white' : isStageCompleted ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-400'
                      }`}>
                        <Target className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <h4 className="text-xl font-black text-black uppercase tracking-tighter">{stage}</h4>
                          <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                            isActive 
                              ? 'bg-petrol text-white animate-pulse' 
                              : isStageCompleted 
                                ? 'bg-emerald-100 text-emerald-800' 
                                : 'bg-gray-100 text-gray-400'
                          }`}>
                            {isActive ? 'Ativo' : isStageCompleted ? 'Concluído' : 'Aguardando'}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">
                          Setor: {stageRole}
                        </p>
                      </div>
                    </div>

                    {!isAuthorizedForStage && (
                      <div className="flex items-center gap-2 bg-red-50 text-red-600 border border-red-100 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider">
                        <Lock className="w-4 h-4" /> Acesso Bloqueado e Desativado
                      </div>
                    )}
                  </div>

                  {/* Card Body - Content hidden or disabled completely if not permitted */}
                  {!isAuthorizedForStage ? (
                    <div className="p-8 bg-gray-50/50 border-t border-gray-100/50 flex flex-col items-center justify-center text-center space-y-3">
                      <div className="p-3 bg-red-100/60 text-red-600 rounded-full">
                        <Lock className="w-8 h-8" />
                      </div>
                      <div className="max-w-md">
                        <h5 className="text-xs font-black text-red-600 uppercase tracking-widest mb-1">
                          Parâmetros e Dados Protegidos
                        </h5>
                        <p className="text-[11px] text-gray-400 font-semibold uppercase leading-normal">
                          Por diretiva de isolamento, você está proibido de visualizar ou alterar comandos do setor de {stage}. Apenas operários de {stageRole} ou a Gestão Geral podem alterar estes dados.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 space-y-8 text-black">
                      
                      {/* Operator Assignment */}
                      <div className="border-b border-gray-100 pb-8">
                        
                        {/* 1. Responsable Operator */}
                        <div className="space-y-3 max-w-xl">
                          <label className="text-[10px] font-black text-black uppercase tracking-widest block">
                            Identificação do Operador Responsável
                          </label>
                          <div className="flex gap-3">
                            <input 
                              type="text" 
                              value={opState[stage]} 
                              onChange={(e) => setOpState({ ...opState, [stage]: e.target.value })}
                              placeholder={`Nome do operador do setor ${stage}...`}
                              className="flex-1 p-4 bg-gray-50 border border-gray-200 text-xs font-black rounded-xl text-black focus:bg-white focus:border-petrol outline-none transition-all"
                            />
                            <button 
                              onClick={() => handleSaveSectorData(stage)}
                              className="bg-black hover:bg-gray-800 text-white font-black px-5 py-2.5 rounded-xl uppercase text-[10px] tracking-wider transition-all"
                            >
                              Salvar
                            </button>
                          </div>
                          {getStageOperatorName(stage) && (
                            <p className="text-[9px] text-emerald-600 font-bold uppercase tracking-wider">
                              Confirmado atual: <strong className="font-extrabold">{getStageOperatorName(stage)}</strong>
                            </p>
                          )}
                        </div>

                      </div>

                      {/* Quality Checklist section */}
                      <div className="space-y-4">
                        <h5 className="text-xs font-black text-black uppercase tracking-widest">
                          Checklist de Conformidade de Qualidade do Setor
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {stageChecklist.map((item) => (
                            <button 
                              key={item.id} 
                              onClick={() => onToggleCheck(os.id, stage, item.id)} 
                              className={`flex items-center gap-4 p-5 rounded-2xl border transition-all text-left ${
                                item.completed 
                                  ? 'bg-petrol text-white border-petrol' 
                                  : 'bg-gray-50 text-gray-700 border-gray-100 hover:border-gray-300'
                              }`}
                            >
                              <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 ${
                                item.completed ? 'bg-white border-white' : 'border-gray-200'
                              }`}>
                                {item.completed && <div className="w-3 h-3 bg-petrol rounded-sm" />}
                              </div>
                              <span className="text-[11px] font-black uppercase tracking-tight leading-snug">
                                {item.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Waste logs for this sector */}
                      <div className="border-t border-gray-100 pt-6 space-y-4">
                        <div className="flex items-center gap-3">
                          <AlertCircle className="w-5 h-5 text-red-500" />
                          <h5 className="text-xs font-black text-black uppercase tracking-widest">
                            Controle de Desperdício Interno ({stage})
                          </h5>
                        </div>

                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest block">
                                Quantidade de Desperdício (unidades)
                              </label>
                              <input 
                                type="number" 
                                min="0"
                                placeholder="Ex: 50" 
                                value={wasteInputs[stage] || ''} 
                                onChange={(e) => setWasteInputs({ ...wasteInputs, [stage]: e.target.value })}
                                className="w-full p-4 bg-gray-50 border border-gray-200 text-black font-semibold rounded-2xl focus:border-red-500 focus:bg-white outline-none transition-all placeholder:text-gray-300 text-xs font-bold" 
                              />
                            </div>

                            <div className="space-y-2">
                              <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest block">
                                O que houve de desperdício? (Descreva o material/motivo)
                              </label>
                              <input 
                                type="text" 
                                placeholder="Ex: Folhas rasgadas, erro de ajuste, tinta borrada..." 
                                value={wasteDescInputs[stage] || ''} 
                                onChange={(e) => setWasteDescInputs({ ...wasteDescInputs, [stage]: e.target.value })}
                                className="w-full p-4 bg-gray-50 border border-gray-200 text-black font-semibold rounded-2xl focus:border-red-500 focus:bg-white outline-none transition-all placeholder:text-gray-300 text-xs font-bold" 
                              />
                            </div>
                          </div>

                          <div className="flex justify-end">
                            <button 
                              onClick={() => handleSaveWasteForSector(stage)} 
                              className="bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] px-8 py-4 transition-all shadow-md active:scale-95"
                            >
                              Registrar Desperdício
                            </button>
                          </div>
                        </div>

                        {os.wastes?.[stage] !== undefined && (
                          <div className="p-5 bg-red-50/70 border border-red-100 rounded-[24px] space-y-2 text-black">
                            <div className="flex justify-between items-start text-xs">
                              <span className="text-[10px] font-black text-red-700 uppercase tracking-wider block">Desperdício Homologado</span>
                              {os.wasteOperators?.[stage] && (
                                <span className="text-[9px] text-gray-400 font-extrabold uppercase">
                                  por: {os.wasteOperators[stage]}
                                </span>
                              )}
                            </div>
                            <div className="flex items-baseline gap-2">
                              <span className="text-2xl font-black text-black">{os.wastes[stage].toLocaleString('pt-BR')}</span>
                              <span className="text-[10px] font-black text-gray-500 uppercase">Unidades</span>
                            </div>
                            {os.wasteDescriptions?.[stage] && (
                              <div className="pt-2 border-t border-red-100/60 mt-2">
                                <span className="text-[9px] font-black text-red-500 uppercase tracking-wider block">O que houve:</span>
                                <p className="text-xs font-black text-black uppercase mt-0.5 leading-snug">{os.wasteDescriptions[stage]}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Process Execution Control (Active status change) */}
                      {isActive && (
                        <div className="border-t border-gray-100 pt-8 animate-in slide-in-from-top duration-300">
                          <h5 className="text-xs font-black text-black uppercase tracking-widest mb-4">
                            Controle Operacional da Linha de Produção
                          </h5>
                          {!isStarted ? (
                            <button 
                              onClick={() => onUpdate(os.id, stage, 'INICIO')} 
                              className="w-full p-6 bg-petrol text-white font-black rounded-3xl shadow-xl hover:scale-[1.01] transition-all uppercase tracking-[0.2em] text-xs border-b-8 border-black/20"
                            >
                              Iniciar Processamento no Setor
                            </button>
                          ) : (
                            <button 
                              disabled={!allChecked} 
                              onClick={() => onUpdate(os.id, stage, 'FIM')} 
                              className={`w-full p-6 text-white font-black rounded-3xl shadow-xl transition-all uppercase tracking-[0.2em] text-xs border-b-8 border-black/20 ${
                                allChecked 
                                  ? 'bg-emerald-600 hover:scale-[1.01]' 
                                  : 'bg-gray-400 opacity-60 cursor-not-allowed'
                              }`}
                            >
                              {allChecked ? 'Liberar para o Próximo Setor' : 'Checklist de Qualidade Requerido'}
                            </button>
                          )}
                        </div>
                      )}

                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Diário de Bordo */}
          <div className="bg-white rounded-[48px] shadow-xl p-12 border border-gray-100">
            <h3 className="text-2xl font-black text-black mb-12 flex items-center gap-4 uppercase tracking-tighter">
              <MessageSquare className="w-8 h-8 text-petrol" /> Diário de Bordo
            </h3>
            <div className="space-y-6 mb-10 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
              {os.comments.map((comment) => (
                <div key={comment.id} className="p-6 bg-gray-50 rounded-[32px] border border-gray-100 flex gap-5">
                  <div className="w-12 h-12 rounded-2xl bg-petrol flex items-center justify-center text-white font-black text-xs shrink-0 shadow-md uppercase">
                    {comment.user.charAt(0)}
                  </div>
                  <div className="flex-1 text-black">
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-[10px] font-black text-black uppercase tracking-widest">{comment.user}</span>
                       <span className="text-[9px] text-gray-400 font-bold uppercase">{comment.timestamp}</span>
                    </div>
                    <p className="text-sm font-semibold leading-relaxed">{comment.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-4 p-2 bg-gray-50 rounded-[32px] border-2 border-transparent focus-within:border-petrol transition-all">
               <input 
                 value={newComment} 
                 onChange={e => setNewComment(e.target.value)} 
                 onKeyDown={e => e.key === 'Enter' && (onAddComment(os.id, newComment), setNewComment(''))} 
                 placeholder="Anotação técnica..." 
                 className="flex-1 bg-transparent p-5 outline-none text-black font-black text-sm" 
               />
               <button 
                 onClick={() => { onAddComment(os.id, newComment); setNewComment(''); }} 
                 className="p-5 bg-petrol text-white rounded-[24px] shadow-xl hover:scale-105 transition-all"
               >
                 <Send className="w-6 h-6" />
               </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-10 lg:sticky lg:top-10 h-fit">
          <div className="bg-white rounded-[48px] shadow-xl p-12 flex flex-col items-center border border-gray-100 space-y-6">
            <h4 className="text-[10px] font-black text-black uppercase tracking-[0.4em]">Setor / Localização Atual</h4>
            <div className="w-full p-6 bg-petrol/5 rounded-[32px] border-2 border-petrol/15 text-center">
              <span className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Setor em que se encontra</span>
              <p className="text-xl font-black text-petrol uppercase tracking-tight leading-tight">{os.currentStatus}</p>
            </div>
            <div className="text-center">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Identificador de Lote</span>
              <p className="text-base font-black text-black uppercase tracking-tighter leading-none">{os.id}</p>
            </div>
          </div>

          {user?.role === UserRole.ADMIN && (
            <div className="bg-white rounded-[48px] shadow-xl p-12 border border-gray-100 space-y-8">
              <h4 className="text-xl font-black text-black flex items-center gap-3 uppercase tracking-tighter">
                <History className="w-6 h-6 text-petrol" /> Log do Sistema
              </h4>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider -mt-2">
                Histórico completo de alterações e auditoria desta O.S.
              </p>
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {(!os.changeLogs || os.changeLogs.length === 0) ? (
                  <p className="text-xs text-gray-400 font-bold uppercase text-center py-6 text-gray-300">Nenhum registro de alteração ainda.</p>
                ) : (
                  os.changeLogs.map((log) => (
                    <div key={log.id} className="p-4 bg-gray-50 rounded-[24px] border border-gray-100 text-black text-xs space-y-1.5 hover:bg-gray-100/50 transition-all">
                      <div className="flex justify-between items-center gap-2">
                        <span className="font-extrabold text-[9px] uppercase tracking-wider text-petrol truncate max-w-[130px]">{log.user}</span>
                        <span className="text-[8px] text-gray-400 font-bold uppercase shrink-0">{log.timestamp}</span>
                      </div>
                      <p className="font-bold text-gray-800 leading-normal text-xs">{log.description}</p>
                      <div className="text-[8px] font-bold uppercase text-gray-400 tracking-wider">Perfil: {log.role}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const KanbanView: React.FC<{ 
  osList: OS[], 
  user: User,
  onAddComment: (osId: string, text: string) => void,
  onOSClick: (id: string) => void,
  setView: (v: ViewState) => void
}> = ({ osList, user, onAddComment, onOSClick, setView }) => {
  const columns = [OSStatus.PRE_PRESS, OSStatus.PRINTING, OSStatus.CUTTING, OSStatus.FINISHING, OSStatus.SHIPPING];
  return (
    <div className="h-full flex flex-col space-y-10 animate-in fade-in duration-500">
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-5xl font-black text-black tracking-tighter uppercase leading-none">Status Kanban</h1>
          <p className="text-black font-black mt-2 opacity-100 uppercase text-xs tracking-[0.3em]">Gestão de Fluxo Industrial</p>
        </div>
      </header>

      <div className="flex-1 overflow-x-auto pb-10 custom-scrollbar">
        <div className="flex gap-10 h-full min-w-max">
          {columns.map(column => (
            <div key={column} className="w-[380px] bg-gray-200/50 rounded-[56px] flex flex-col p-8 border-2 border-transparent hover:border-gray-200 transition-all">
              <div className="flex items-center justify-between mb-10 px-4">
                 <h3 className="font-black text-black uppercase text-xs tracking-[0.3em] flex items-center gap-4"><div className="w-4 h-4 rounded-full bg-petrol shadow-md" /> {column}</h3>
                 <span className="bg-white text-black px-5 py-2.5 rounded-full text-[10px] font-black shadow-sm border border-gray-100 uppercase tracking-widest">{osList.filter(o => o.currentStatus === column).length} Lotes</span>
              </div>
              <div className="space-y-8 overflow-y-auto flex-1 pr-2 custom-scrollbar">
                {osList.filter(o => o.currentStatus === column).map(os => (
                  <div key={os.id} onClick={() => onOSClick(os.id)} className="bg-white rounded-[48px] p-10 shadow-sm border-2 border-transparent hover:border-petrol transition-all cursor-pointer relative overflow-hidden group">
                    <p className="text-[11px] font-black text-black uppercase tracking-widest mb-4">{os.id}</p>
                    <p className="text-xl font-black text-black mb-1 uppercase tracking-tighter truncate leading-tight">{os.customerName}</p>
                    <p className="text-[11px] font-black text-black uppercase tracking-widest mb-6">{os.productType}</p>
                    <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                      <div className="flex items-center gap-3 text-black font-black text-[10px] uppercase tracking-tighter"><Clock className="w-4 h-4 opacity-100" /> {os.deliveryDate.split('-').reverse().slice(0,2).join('/')}</div>
                      <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-black transition-all" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const DashboardView: React.FC<{ osList: OS[], alerts: OSAlert[], user: User, onExportBackup: () => void }> = ({ osList, alerts, user, onExportBackup }) => {
  const delayedCount = osList.filter(o => new Date(o.deliveryDate) < new Date() && o.currentStatus !== OSStatus.COMPLETED).length;
  const completedCount = osList.filter(o => o.currentStatus === OSStatus.COMPLETED).length;

  // 1. Índice de Retrabalho (Rework Rate) — compatible with both unified flag and sector reworks
  const totalOSCount = osList.length;
  const reworkOSList = osList.filter(o => o.isRework || Object.values(o.reworks || {}).some(r => r));
  const reworkOSCount = reworkOSList.length;
  const reworkRate = totalOSCount > 0 ? ((reworkOSCount / totalOSCount) * 100).toFixed(1) : "0.0";

  // 2. Produtividade por Funcionário (Soma de tiragens processadas em todos os 5 setores)
  const operatorProductivity: Record<string, { totalVolume: number, tasksCount: number }> = {};
  
  osList.forEach(o => {
    if (o.operatorPrePress) {
      if (!operatorProductivity[o.operatorPrePress]) operatorProductivity[o.operatorPrePress] = { totalVolume: 0, tasksCount: 0 };
      operatorProductivity[o.operatorPrePress].totalVolume += o.quantity;
      operatorProductivity[o.operatorPrePress].tasksCount += 1;
    }
    if (o.operatorPrinting) {
      if (!operatorProductivity[o.operatorPrinting]) operatorProductivity[o.operatorPrinting] = { totalVolume: 0, tasksCount: 0 };
      operatorProductivity[o.operatorPrinting].totalVolume += o.quantity;
      operatorProductivity[o.operatorPrinting].tasksCount += 1;
    }
    if (o.operatorCutting) {
      if (!operatorProductivity[o.operatorCutting]) operatorProductivity[o.operatorCutting] = { totalVolume: 0, tasksCount: 0 };
      operatorProductivity[o.operatorCutting].totalVolume += o.quantity;
      operatorProductivity[o.operatorCutting].tasksCount += 1;
    }
    if (o.operatorFinishing) {
      if (!operatorProductivity[o.operatorFinishing]) operatorProductivity[o.operatorFinishing] = { totalVolume: 0, tasksCount: 0 };
      operatorProductivity[o.operatorFinishing].totalVolume += o.quantity;
      operatorProductivity[o.operatorFinishing].tasksCount += 1;
    }
    if (o.operatorShipping) {
      if (!operatorProductivity[o.operatorShipping]) operatorProductivity[o.operatorShipping] = { totalVolume: 0, tasksCount: 0 };
      operatorProductivity[o.operatorShipping].totalVolume += o.quantity;
      operatorProductivity[o.operatorShipping].tasksCount += 1;
    }
  });

  const sortedOperators = Object.entries(operatorProductivity).sort((a, b) => b[1].totalVolume - a[1].totalVolume);

  // 3. Tempo Médio de Produção (Tempo de Ciclo para O.S. concluídas que possuem tempos)
  const completedAndTimedOS = osList.filter(o => o.currentStatus === OSStatus.COMPLETED && o.startTime && o.endTime);
  
  let totalMinutes = 0;
  let totalPiecesCompleted = 0;
  
  completedAndTimedOS.forEach(o => {
    const start = new Date(o.startTime!).getTime();
    const end = new Date(o.endTime!).getTime();
    if (end > start) {
      const minutes = (end - start) / 60000;
      totalMinutes += minutes;
      totalPiecesCompleted += o.quantity;
    }
  });

  const averageCycleDurationMinutes = completedAndTimedOS.length > 0 ? (totalMinutes / completedAndTimedOS.length) : 0;
  
  const formatDurationHM = (mins: number) => {
    if (mins <= 0) return "N/A";
    const h = Math.floor(mins / 60);
    const m = Math.round(mins % 60);
    if (h > 0) {
      return `${h}h ${m}m`;
    }
    return `${m}m`;
  };

  const formattedAverageCycle = formatDurationHM(averageCycleDurationMinutes);

  // 4. Tempo Médio por Unidade & Projeção para 1.000 unidades
  const timePerUnitMinutes = totalPiecesCompleted > 0 ? (totalMinutes / totalPiecesCompleted) : 0;
  const timeFor1kUnitsMinutes = timePerUnitMinutes * 1000;

  const formattedTimePerUnit = timePerUnitMinutes > 0 
    ? `${timePerUnitMinutes.toFixed(3)} min/peça (${(timePerUnitMinutes * 60).toFixed(0)} seg)` 
    : "N/A";

  const formattedTimeFor1kUnits = timeFor1kUnitsMinutes > 0 
    ? formatDurationHM(timeFor1kUnitsMinutes) 
    : "N/A";

  const [simulationQty, setSimulationQty] = useState(1000);

  // 5. Relatório de Desperdício por Setor
  const sectorWastes: Record<string, number> = {
    [OSStatus.PRE_PRESS]: 0,
    [OSStatus.PRINTING]: 0,
    [OSStatus.CUTTING]: 0,
    [OSStatus.FINISHING]: 0,
    [OSStatus.SHIPPING]: 0,
  };

  osList.forEach(o => {
    if (o.wastes) {
      Object.entries(o.wastes).forEach(([stage, amt]) => {
        if (sectorWastes[stage] !== undefined) {
          sectorWastes[stage] += amt;
        }
      });
    }
  });

  const totalWasteAllSectors = Object.values(sectorWastes).reduce((sum, v) => sum + v, 0);

  const isAdmin = user.role === UserRole.ADMIN;

  // EMPLOYEE SPECIFIC COUNTS (INDIVIDUAL PERFORMANCE)
  const myProcessedList = osList.filter(o => 
    (o.operatorPrePress && o.operatorPrePress === user.name) ||
    (o.operatorPrinting && o.operatorPrinting === user.name) ||
    (o.operatorCutting && o.operatorCutting === user.name) ||
    (o.operatorFinishing && o.operatorFinishing === user.name) ||
    (o.operatorShipping && o.operatorShipping === user.name)
  );
  const myTotalVolume = myProcessedList.reduce((sum, o) => sum + o.quantity, 0);
  const myTasksCount = myProcessedList.length;

  // Employee's own recorded wastes
  let myTotalWaste = 0;
  osList.forEach(o => {
    if (o.wastes) {
      Object.entries(o.wastes).forEach(([stage, amt]) => {
        if (o.wasteOperators?.[stage] === user.name) {
          myTotalWaste += amt;
        }
      });
    }
  });

  // Count reworks relative to this employee's assignments 
  let myReworksCount = 0;
  osList.forEach(o => {
    if (o.reworks) {
      Object.entries(o.reworks).forEach(([stage, val]) => {
        if (val) {
          const wasSectorOperator = (
            (stage === OSStatus.PRE_PRESS && o.operatorPrePress === user.name) ||
            (stage === OSStatus.PRINTING && o.operatorPrinting === user.name) ||
            (stage === OSStatus.CUTTING && o.operatorCutting === user.name) ||
            (stage === OSStatus.FINISHING && o.operatorFinishing === user.name) ||
            (stage === OSStatus.SHIPPING && o.operatorShipping === user.name)
          );
          if (wasSectorOperator) {
            myReworksCount++;
          }
        }
      });
    }
  });

  // Visual layout if standard operator (Employee View)
  if (!isAdmin) {
    return (
      <div className="space-y-12 animate-in fade-in duration-500 text-black">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="text-[10px] font-black text-petrol uppercase tracking-[0.3em]">Painel Individual</span>
            <h1 className="text-5xl font-black text-black tracking-tighter uppercase leading-none">Minhas Atividades</h1>
            <p className="text-gray-400 font-bold mt-2 uppercase text-xs tracking-wider">
              Operador: {user.name} | Perfil: {user.role}
            </p>
          </div>
          <div className="bg-emerald-50 text-emerald-800 border border-emerald-100 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Painel de Desempenho Homologado
          </div>
        </header>

        {/* Info Box explaining privacy policy */}
        <div className="p-6 bg-teal-50/50 border border-teal-100 rounded-[32px] text-xs font-semibold leading-relaxed text-teal-800 uppercase tracking-tight">
          🔒 POLÍTICA DE PRIVACIDADE & EQUIPE: As estatísticas gerais de faturamento, ciclo produtivo global e o ranking geral dos funcionários são de visualização restrita para o administrador da gráfica. Abaixo estão listados exclusivamente os seus indicadores individuais e desempenho técnico.
        </div>

        {/* Bento Grid layout for employee */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Card 1: Employee Volume and Stages */}
          <div className="bg-white rounded-[40px] p-10 border border-gray-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div className="space-y-4">
              <div className="p-4 bg-teal-50 rounded-2xl w-fit text-petrol">
                <Users className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-2xl font-black uppercase tracking-tighter text-black">Volume de Produção Individual</h3>
                <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest">
                  Total de peças úteis processadas em suas etapas concluídas
                </p>
              </div>
              <div className="pt-4 flex items-baseline gap-4">
                <span className="text-6xl font-black text-[var(--color-petrol)] tracking-tighter">
                  {myTotalVolume.toLocaleString('pt-BR')}
                </span>
                <span className="text-xs font-black text-gray-400 uppercase">PEÇAS</span>
              </div>
            </div>
            <div className="border-t border-gray-100 pt-6 mt-6">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Atuação Geral em Lotes:</span>
              <p className="text-sm font-black text-black mt-1 uppercase">
                {myTasksCount} etapas finalizadas ou em andamento
              </p>
            </div>
          </div>

          {/* Card 2: Recorded Wastes */}
          <div className="bg-white rounded-[40px] p-10 border border-gray-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div className="space-y-4">
              <div className="p-4 bg-red-50 rounded-2xl w-fit text-red-600">
                <AlertCircle className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-2xl font-black uppercase tracking-tighter text-red-700">Meu Desperdício Relatado</h3>
                <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest">
                  Folhas/peças perdidas e descartadas que foram registradas por você
                </p>
              </div>
              <div className="pt-4 flex items-baseline gap-4">
                <span className="text-6xl font-black text-red-600 tracking-tighter">
                  {myTotalWaste.toLocaleString('pt-BR')}
                </span>
                <span className="text-xs font-black text-red-400 uppercase">UNIDADES</span>
              </div>
            </div>
            <div className="border-t border-gray-100 pt-6 mt-6">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Auto-controle de qualidade:</span>
              <p className="text-sm font-black text-black mt-1 uppercase">
                Mantenha o refile e ajustes calibrados para otimizar suas perdas
              </p>
              {myTotalWaste > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 max-h-[120px] overflow-y-auto custom-scrollbar">
                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Suas perdas relatadas:</span>
                  {osList
                    .filter(o => o.wastes)
                    .flatMap(o => {
                      return Object.entries(o.wastes || {}).map(([stage, amt]) => ({
                        id: o.id,
                        stage,
                        amount: amt,
                        desc: o.wasteDescriptions?.[stage] || 'Sem motivo especificado',
                        operator: o.wasteOperators?.[stage]
                      }));
                    })
                    .filter(w => w.operator === user.name && w.amount > 0)
                    .map((w, idx) => (
                      <div key={idx} className="p-2 bg-red-50/50 border border-red-100 rounded-xl text-[10px] flex flex-col gap-0.5">
                        <div className="flex justify-between font-black text-red-700">
                          <span>OS: {w.id} ({w.stage})</span>
                          <span>{w.amount} un</span>
                        </div>
                        <span className="text-black font-semibold uppercase">{w.desc}</span>
                      </div>
                    ))
                  }
                </div>
              )}
            </div>
          </div>

          {/* Card 3: Sector Specific Rework Affects */}
          <div className="bg-white rounded-[40px] p-10 border border-gray-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all md:col-span-2">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-6 mb-6">
              <div>
                <h4 className="text-xl font-black text-black uppercase tracking-tighter">Eventos de Retrabalho no seu Setor</h4>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                  O.S. que envolveram retrabalhos do seu setor técnico
                </p>
              </div>
              <div className="bg-red-50 text-red-600 font-black px-4 py-2 rounded-xl text-xs uppercase tracking-wider">
                {myReworksCount} Alertas de Correção
              </div>
            </div>

            {myProcessedList.filter(o => o.isRework || Object.values(o.reworks || {}).some(r => r)).length === 0 ? (
              <div className="p-8 border-2 border-dashed border-gray-100 rounded-3xl text-center text-gray-400">
                <p className="text-[10px] font-black uppercase tracking-widest">Nenhuma das suas ordens teve retrabalho relatado</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                {myProcessedList.filter(o => o.isRework || Object.values(o.reworks || {}).some(r => r)).map(o => (
                  <div key={o.id} className="p-4 bg-red-50/50 border border-red-100 rounded-2xl flex justify-between items-center text-xs">
                    <div>
                      <span className="font-black text-black">{o.id} — {o.customerName}</span>
                      <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Item: {o.productType} ({o.quantity.toLocaleString('pt-BR')} un)</p>
                    </div>
                    <div className="text-right">
                      <span className="px-3 py-1 bg-red-600 text-white rounded-lg text-[9px] font-black uppercase tracking-widest">Corrigindo</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </section>

        {/* Actionable personal timeline list */}
        <section className="bg-white rounded-[40px] p-10 border border-gray-100 shadow-sm space-y-6">
          <h4 className="text-2xl font-black text-black uppercase tracking-tighter">Minhas Ordens de Serviço Ativas</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-black border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  <th className="pb-4">Código OS</th>
                  <th className="pb-4">Cliente</th>
                  <th className="pb-4">Tipo de Produto</th>
                  <th className="pb-4">Etapa Ativa</th>
                  <th className="pb-4 text-right">Tiragem</th>
                </tr>
              </thead>
              <tbody>
                {myProcessedList.map(o => (
                  <tr key={o.id} className="border-b border-gray-50/50 hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 font-black">{o.id}</td>
                    <td className="py-4 font-semibold uppercase">{o.customerName}</td>
                    <td className="py-4 font-semibold uppercase">{o.productType}</td>
                    <td className="py-4">
                      <span className="px-3 py-1 bg-teal-50 text-teal-800 font-black rounded-lg uppercase text-[9px]">
                        {o.currentStatus}
                      </span>
                    </td>
                    <td className="py-4 text-right font-black">{o.quantity.toLocaleString('pt-BR')} un</td>
                  </tr>
                ))}
                {myProcessedList.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-400 uppercase font-black text-[10px] tracking-widest">
                      Nenhuma O.S. vinculada a você no momento
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

      </div>
    );
  }

  // Full Executive Dashboard layout for visual monitoring (Admin View)
  return (
    <div className="space-y-12 animate-in fade-in duration-500 text-black">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-5xl font-black text-black tracking-tighter uppercase leading-none">Métricas de Fábrica</h1>
          <p className="text-black font-black mt-2 opacity-100 uppercase text-xs tracking-[0.3em]">Visão Geral de Produtividade & KPIs Gráficos</p>
        </div>
        <button
          onClick={onExportBackup}
          className="bg-petrol hover:bg-teal-600 text-white rounded-2xl font-black uppercase tracking-widest text-[11px] px-6 py-4 transition-all shadow-md active:scale-95 flex items-center gap-2 self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          Exportar Backup
        </button>
      </header>

      {/* Admin Monitoring Section */}
      {isAdmin && (
        <section className="bg-white rounded-[48px] p-10 border border-gray-100 shadow-xl space-y-8">
           <div className="flex items-center gap-4">
              <div className="p-3 bg-red-100 rounded-2xl"><Bell className="text-red-600 w-6 h-6" /></div>
              <div>
                <h3 className="text-2xl font-black text-black uppercase tracking-tighter leading-none">Monitoramento de Etapas</h3>
                <p className="text-[10px] text-red-600 font-black uppercase tracking-widest mt-1">Alertas de abandono ou interrupção</p>
              </div>
           </div>

           <div className="space-y-4 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
              {alerts.length === 0 ? (
                <div className="p-10 border-2 border-dashed border-gray-100 rounded-[32px] flex flex-col items-center justify-center text-gray-300">
                    <ShieldCheck className="w-12 h-12 mb-4" />
                    <p className="text-[10px] font-black uppercase tracking-widest">Nenhuma interrupção registrada</p>
                </div>
              ) : (
                alerts.map(alert => (
                  <div key={alert.id} className="p-6 bg-red-50/50 border-l-[6px] border-red-500 rounded-r-[28px] flex items-center justify-between">
                     <div className="flex items-center gap-5">
                        <History className="text-red-600 w-8 h-8" />
                        <div>
                          <p className="text-[10px] font-black text-red-600 uppercase tracking-widest">{alert.type === 'ABANDONO' ? 'Saída Prematura' : 'Interrupção'}</p>
                          <h4 className="text-lg font-black text-black uppercase tracking-tighter">{alert.osId} — {alert.stage}</h4>
                          <p className="text-[10px] text-black font-bold uppercase tracking-widest opacity-60">Operador: {alert.user} às {alert.timestamp}</p>
                        </div>
                     </div>
                     <div className="hidden md:block">
                        <button className="px-6 py-2 bg-black text-white rounded-xl text-[9px] font-black uppercase tracking-widest">Investigar</button>
                     </div>
                  </div>
                ))
              )}
           </div>
        </section>
      )}

      {/* Bloco principal de 4 KPIs da Gráfica */}
      <section className="space-y-6">
        <h3 className="text-2xl font-black text-black uppercase tracking-tighter">Indicadores de Desempenho (OS-KPIs)</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* KPI 1: Índice de Retrabalho */}
          <div className="bg-white rounded-[48px] p-10 border border-gray-100 shadow-sm flex flex-col justify-between hover:shadow-xl transition-all relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-red-50 rounded-bl-[80px] -z-10 flex items-center justify-center pt-2 pl-4"><AlertCircle className="w-8 h-8 text-red-600/30" /></div>
            <div>
              <span className="text-[10px] font-black text-red-600 uppercase tracking-[0.2em]">KPI 1</span>
              <h4 className="text-2xl font-black text-black uppercase tracking-tighter mt-1">Índice de Retrabalho</h4>
              <p className="text-xs text-gray-500 font-bold mt-1">Porcentagem de O.S. que precisaram de nova tiragem ou correção.</p>
              
              <div className="my-8 flex items-baseline gap-4">
                <span className="text-6xl font-black text-red-600 tracking-tighter">{reworkRate}%</span>
                <span className="text-xs font-black text-gray-400 uppercase">({reworkOSCount} de {totalOSCount} O.S.)</span>
              </div>
            </div>

            {reworkOSList.length > 0 ? (
              <div className="border-t border-gray-100 pt-6 space-y-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-black">Histórico de Falhas / Correções:</p>
                <div className="space-y-3 max-h-[120px] overflow-y-auto pr-2 custom-scrollbar">
                  {reworkOSList.map(o => {
                    const stageReasonString = o.reworkReasons 
                      ? Object.entries(o.reworkReasons)
                          .filter(([_, reason]) => reason)
                          .map(([stage, reason]) => `${stage}: ${reason}`)
                          .join(" | ")
                      : '';
                    const finalReason = stageReasonString || o.reworkReason || 'Erro não especificado';

                    return (
                      <div key={o.id} className="p-3 bg-red-50 border border-red-100 rounded-xl text-[11px]">
                        <span className="font-black text-red-700">{o.id} ({o.customerName})</span>: {finalReason}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-xs text-emerald-600 font-black uppercase mt-4">✓ Zero retrabalhos em todos os lotes</p>
            )}
          </div>

          {/* KPI 3 & 4: Tempos de Produção e Ciclo */}
          <div className="bg-white rounded-[48px] p-10 border border-gray-100 shadow-sm flex flex-col justify-between hover:shadow-xl transition-all relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-teal-50 rounded-bl-[80px] -z-10 flex items-center justify-center pt-2 pl-4"><Clock className="w-8 h-8 text-petrol/30" /></div>
            <div>
              <span className="text-[10px] font-black text-petrol uppercase tracking-[0.2em]">KPIs 3 & 4</span>
              <h4 className="text-2xl font-black text-black uppercase tracking-tighter mt-1">Ciclo de Produção</h4>
              <p className="text-xs text-gray-500 font-bold mt-1">Tempo médio de conclusão de O.S. e estimativa industrial.</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 my-8">
                <div className="p-4 bg-gray-50 rounded-2xl">
                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-1">Tempo Médio p/ Lote</span>
                  <span className="text-2xl font-black text-black">{formattedAverageCycle}</span>
                </div>
                <div className="p-4 bg-gray-50 rounded-2xl">
                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-1">Tempo Médio p/ Unidade</span>
                  <span className="text-sm font-black text-black block truncate">{formattedTimePerUnit}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6 space-y-4">
              <div className="flex justify-between items-center bg-teal-50 p-4 rounded-2xl">
                <div>
                  <span className="text-[9px] font-black text-petrol uppercase tracking-widest block">Projeção por 1.000 un.</span>
                  <span className="text-lg font-black text-petrol">~ {formattedTimeFor1kUnits}</span>
                </div>
                <div className="text-right text-[10px] font-black text-gray-400 uppercase">como Folhetos e Cartões</div>
              </div>

              {/* Dynamic Projection Predictor */}
              <div className="space-y-2 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <div className="flex justify-between items-center">
                  <label htmlFor="simulQty" className="text-[10px] font-black text-black uppercase tracking-widest">Simulador de Tiragem:</label>
                  <span className="text-xs font-black text-petrol">{simulationQty} UN</span>
                </div>
                <input 
                  id="simulQty"
                  type="range" 
                  min="100" 
                  max="10000" 
                  step="100" 
                  value={simulationQty} 
                  onChange={e => setSimulationQty(parseInt(e.target.value))} 
                  className="w-full accent-petrol h-2 bg-gray-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[9px] font-black text-gray-400 uppercase pt-1">
                  <span>100 UN</span>
                  <span>Tempo Estimado: <strong className="text-black">{formatDurationHM(timePerUnitMinutes * simulationQty)}</strong></span>
                  <span>10k UN</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* KPI 2 & Desperdício & Planta Status */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* KPI 2: Produtividade por Funcionário */}
          <div className="bg-white rounded-[48px] p-10 border border-gray-100 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-gray-50 rounded-2xl"><Users className="w-6 h-6 text-black" /></div>
                <div>
                  <span className="text-[10px] font-black text-black uppercase tracking-[0.2em]">KPI 2</span>
                  <h4 className="text-2xl font-black text-black uppercase tracking-tighter">Produtividade por Funcionário</h4>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Soma das tiragens acumuladas finalizadas</p>
                </div>
              </div>

              {sortedOperators.length === 0 ? (
                <div className="p-10 border-2 border-dashed border-gray-100 rounded-[32px] flex flex-col items-center justify-center text-gray-300">
                  <Users className="w-12 h-12 mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-widest">Nenhum operador com registros ainda</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {sortedOperators.map(([name, stats]) => {
                    const maxVolume = sortedOperators[0] ? sortedOperators[0][1].totalVolume : 1;
                    const ratio = (stats.totalVolume / maxVolume) * 100;

                    return (
                      <div key={name} className="space-y-2">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-black text-black uppercase tracking-wide">{name}</span>
                          <span className="font-black text-gray-600 uppercase">
                            {stats.totalVolume.toLocaleString('pt-BR')} un. <span className="opacity-40">({stats.tasksCount} etapas)</span>
                          </span>
                        </div>
                        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden relative flex items-center">
                          <div 
                            className="h-full bg-petrol rounded-full transition-all duration-1000" 
                            style={{ width: `${ratio}%` }} 
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Desperdício por Setor */}
          <div className="bg-white rounded-[48px] p-10 border border-gray-100 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-red-50 text-red-600 rounded-2xl"><AlertCircle className="w-6 h-6" /></div>
                <div>
                  <span className="text-[10px] font-black text-red-600 uppercase tracking-[0.2em]">KPI de Controle</span>
                  <h4 className="text-2xl font-black text-black uppercase tracking-tighter">Desperdício por Setor</h4>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Soma de folhas/peças descartadas relatadas</p>
                </div>
              </div>

              <div className="space-y-6">
                {Object.entries(sectorWastes).map(([sector, wasteAmt]) => {
                  const maxWaste = Math.max(...Object.values(sectorWastes), 1);
                  const ratio = (wasteAmt / maxWaste) * 100;

                  return (
                    <div key={sector} className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-black text-black uppercase tracking-wide">{sector}</span>
                        <span className="font-black text-red-600 uppercase">
                          {wasteAmt.toLocaleString('pt-BR')} un.
                        </span>
                      </div>
                      <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden relative flex items-center">
                        <div 
                          className="h-full bg-red-500 rounded-full transition-all duration-1000" 
                          style={{ width: `${ratio}%` }} 
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Detailed waste reasons list for Admin */}
              {totalWasteAllSectors > 0 && (
                <div className="pt-6 border-t border-gray-100 space-y-4 mt-6">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Eventos Recentes de Desperdício:</span>
                  <div className="space-y-3 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar text-[11px]">
                    {osList
                      .filter(o => o.wastes)
                      .flatMap(o => {
                        return Object.entries(o.wastes || {}).map(([stage, amt]) => ({
                          id: o.id,
                          client: o.customerName,
                          stage,
                          amount: amt,
                          desc: o.wasteDescriptions?.[stage] || 'Sem motivo especificado',
                          operator: o.wasteOperators?.[stage] || 'Não identificado'
                        }));
                      })
                      .filter(w => w.amount > 0)
                      .map((w, idx) => (
                        <div key={idx} className="p-3 bg-red-50/40 border border-red-100 rounded-2xl flex flex-col gap-1">
                          <div className="flex justify-between font-black text-red-700">
                            <span>OS: {w.id} ({w.stage})</span>
                            <span className="px-2 py-0.5 bg-red-100 text-red-800 rounded font-black text-[9px]">{w.amount} un</span>
                          </div>
                          <span className="text-gray-500 font-bold uppercase text-[9px]">Cliente: {w.client}</span>
                          <p className="text-black font-semibold mt-0.5 leading-tight uppercase text-[10px]">
                            Ocorrência: <span className="text-red-700 font-black">{w.desc}</span> <span className="text-gray-400 font-bold">({w.operator})</span>
                          </p>
                        </div>
                      ))
                    }
                  </div>
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-gray-100 flex justify-between items-center bg-red-50/50 p-4 rounded-2xl mt-6">
              <span className="text-[10px] font-black text-red-600 uppercase tracking-widest">Desperdiçado total:</span>
              <strong className="text-sm font-black text-red-600">{totalWasteAllSectors.toLocaleString('pt-BR')} un.</strong>
            </div>
          </div>

          {/* Planta Industrial Status (Geral) */}
          <div className="bg-white rounded-[48px] p-10 border border-gray-100 shadow-sm flex flex-col justify-between hover:shadow-xl transition-all text-black">
            <div className="space-y-6">
              <p className="text-[10px] font-black text-black uppercase tracking-widest">Informações de Fluxo da Planta</p>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                  <span className="text-xs font-black text-gray-500 uppercase">Capacidade Instalada</span>
                  <span className="text-sm font-black text-black">OEE 92%</span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                  <span className="text-xs font-black text-gray-500 uppercase">Setores Monitorados</span>
                  <span className="text-sm font-black text-black">05 Ativos</span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                  <span className="text-xs font-black text-gray-500 uppercase">O.S. Concluídas</span>
                  <span className="text-sm font-black text-emerald-600">{completedCount} Unidades</span>
                </div>
                <div className="flex justify-between items-center pb-1">
                  <span className="text-xs font-black text-gray-500 uppercase">Taxa Estável Geral</span>
                  <span className="text-sm font-black text-black">Alta Performance</span>
                </div>
              </div>
            </div>

            <div className="p-6 bg-petrol text-white rounded-3xl mt-6">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] mb-1 block opacity-60">Status do Servidor</span>
              <span className="text-xs font-black uppercase tracking-wider block">Estações Sincronizadas</span>
            </div>
          </div>

        </div>
      </section>

      {/* Resumo de Operações Rápidas */}
      <section className="space-y-6">
        <h3 className="text-2xl font-black text-black uppercase tracking-tighter">Visão de Portfólio Ativo</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { label: 'O.S. em Curso', value: osList.filter(o => o.currentStatus !== OSStatus.COMPLETED).length, icon: Clock, color: 'text-petrol', bg: 'bg-teal-50' },
            { label: 'Atrasos Atuais', value: delayedCount, icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
            { label: 'Total Concluídas', value: completedCount, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: 'Entregas Previstas', value: osList.length, icon: TrendingUp, color: 'text-black', bg: 'bg-gray-100' },
          ].map((stat, idx) => (
            <div key={idx} className="bg-white rounded-[40px] p-10 shadow-sm border border-gray-100 flex items-center gap-6 hover:shadow-xl transition-all">
              <div className={`p-6 rounded-[28px] ${stat.bg} shadow-inner`}><stat.icon className={`w-10 h-10 ${stat.color}`} /></div>
              <div>
                <p className="text-[10px] font-black text-black uppercase tracking-widest leading-none mb-2">{stat.label}</p>
                <p className="text-4xl font-black text-black tracking-tighter">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default App;
