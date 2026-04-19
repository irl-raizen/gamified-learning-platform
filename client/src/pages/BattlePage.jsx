import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth.js";
import { useSocket } from "@/hooks/useSocket.js";
import { fetchChallengesApi } from "@/api/challengeApi.js";
import { CodeEditor } from "@/components/CodeEditor.jsx";
import { DifficultyBadge } from "@/components/DifficultyBadge.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { Loader } from "@/components/ui/Loader.jsx";
import { Alert } from "@/components/ui/Alert.jsx";
import { SOCKET_EVENTS } from "@/shared/constants/socketEvents.js";

const useTimer = (active) => {
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (active) {
      intervalRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [active]);

  const format = () => {
    const m = Math.floor(elapsed / 60)
      .toString()
      .padStart(2, "0");
    const s = (elapsed % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return { elapsed, format, reset: () => setElapsed(0) };
};

export const BattlePage = () => {
  const { user } = useAuth();
  const { socket } = useSocket();

  const [gameMode, setGameMode] = useState("select");
  const [gameState, setGameState] = useState("idle");
  const [roomCode, setRoomCode] = useState("");
  const [roomPlayers, setRoomPlayers] = useState([]);
  const [joinRoomCode, setJoinRoomCode] = useState("");
  const [challenge, setChallenge] = useState(null);
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const timer = useTimer(gameState === "playing");

  const handleCreateRoom = () => {
    if (!socket?.connected) {
      setError("Not connected");
      return;
    }
    socket.emit(SOCKET_EVENTS.ROOM_CREATE);
    setGameMode("room");
  };

  const handleJoinRoom = () => {
    if (!socket?.connected || !joinRoomCode.trim()) return;
    socket.emit(SOCKET_EVENTS.ROOM_JOIN, {
      roomCode: joinRoomCode.toUpperCase(),
    });
    setGameMode("room");
  };

  const handleLeaveRoom = () => {
    socket?.emit(SOCKET_EVENTS.ROOM_LEAVE, { roomCode });
    setGameMode("select");
    setRoomCode("");
    setRoomPlayers([]);
  };

  const handleJoinQueue = () => {
    if (!socket?.connected) return;
    setGameMode("queue");
    setGameState("waiting");
    socket.emit(SOCKET_EVENTS.QUEUE_JOIN);
  };

  const handleLeaveQueue = () => {
    socket?.emit(SOCKET_EVENTS.QUEUE_LEAVE);
    setGameMode("select");
    setGameState("idle");
  };

  const handleStartRoomMatch = async () => {
    if (!socket?.connected || !roomCode) return;
    try {
      const { challenges } = await fetchChallengesApi();
      if (challenges?.length > 0) {
        const randomChallenge =
          challenges[Math.floor(Math.random() * challenges.length)];
        socket.emit(SOCKET_EVENTS.ROOM_START, {
          roomCode,
          challengeId: randomChallenge.id,
        });
      }
    } catch {
      setError("Failed to load challenge");
    }
  };

  const handleSubmit = () => {
    if (!code.trim() || !challenge || !socket?.connected) return;
    socket.emit(SOCKET_EVENTS.GAME_SUBMIT, {
      code,
      challengeId: challenge.id,
      language: "javascript",
      timeTaken: timer.elapsed,
      roomCode: roomCode || undefined,
    });
  };

  useEffect(() => {
    if (!socket) return;

    socket.on(SOCKET_EVENTS.ROOM_UPDATE, (data) => {
      if (data.room) {
        setRoomCode(data.room.code);
        setRoomPlayers(data.room.players || []);
      }
    });

    socket.on(SOCKET_EVENTS.ROOM_ERROR, (data) => {
      setError(data.message || "Room error");
      setGameMode("select");
    });

    socket.on(SOCKET_EVENTS.MATCH_START, async (data) => {
      try {
        const { challenges } = await fetchChallengesApi();
        if (challenges?.length > 0) {
          const randomChallenge =
            challenges[Math.floor(Math.random() * challenges.length)];
          setChallenge(randomChallenge);
          setCode(randomChallenge.starterCode || "");
        }
      } catch {
        setError("Failed to load challenge");
      }
      setGameState("playing");
    });

    socket.on(SOCKET_EVENTS.GAME_UPDATE, (data) => {
      if (data.event === "submission_recorded") {
        setResult({ message: "Submitted!" });
      }
    });

    socket.on(SOCKET_EVENTS.MATCH_ABANDONED, (data) => {
      setError(data.message || "Match abandoned");
      setGameMode("select");
      setGameState("idle");
    });

    return () => {
      socket.off(SOCKET_EVENTS.ROOM_UPDATE);
      socket.off(SOCKET_EVENTS.ROOM_ERROR);
      socket.off(SOCKET_EVENTS.MATCH_START);
      socket.off(SOCKET_EVENTS.GAME_UPDATE);
      socket.off(SOCKET_EVENTS.MATCH_ABANDONED);
    };
  }, [socket]);

  if (gameMode === "select") {
    return (
      <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4 animate-fade-in">
        <div className="text-center max-w-2xl">
          <span className="text-6xl mb-6 block animate-bounce-soft">⚔️</span>
          <h2 className="text-3xl font-bold text-white mb-8">Battle Arena</h2>
          <p className="text-slate-400 mb-12">
            Challenge other players in real-time coding
          </p>

          {error && (
            <Alert variant="error" className="mb-6 animate-slide-in">
              {error}
            </Alert>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 hover-lift hover:border-brand-500/40 transition-smooth group">
              <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-brand-400 transition-smooth">🚀 Quick Match</h3>
              <p className="text-slate-400 text-sm mb-4">Auto-matched with opponent</p>
              <Button className="w-full" onClick={handleJoinQueue}>
                Join Queue
              </Button>
            </div>

            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 hover-lift hover:border-brand-500/40 transition-smooth group">
              <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-brand-400 transition-smooth">👥 Private Room</h3>
              <p className="text-slate-400 text-sm mb-4">Challenge a friend</p>
              <Button className="w-full" onClick={handleCreateRoom}>
                Create Room
              </Button>
            </div>
          </div>

          <div className="border-t border-slate-700 pt-8 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <p className="text-slate-400 text-sm mb-4">Have a room code?</p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Room code"
                value={joinRoomCode}
                onChange={(e) => setJoinRoomCode(e.target.value.toUpperCase())}
                maxLength="6"
                className="flex-1 px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white hover:border-slate-500 focus:border-brand-500 focus:outline-none transition-smooth"
              />
              <Button onClick={handleJoinRoom}>Join</Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (gameMode === "queue" && gameState === "waiting") {
    return (
      <div className="min-h-[calc(100vh-56px)] flex items-center justify-center animate-fade-in">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-slate-700 border-t-brand-500 rounded-full animate-spin mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Finding opponent...</h2>
          <Button variant="ghost" onClick={handleLeaveQueue}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  if (gameMode === "room" && gameState !== "playing") {
    const canStart = roomPlayers.length === 2 && roomCode;
    return (
      <div className="min-h-[calc(100vh-56px)] flex items-center justify-center animate-fade-in">
        <div className="text-center max-w-md">
          <span className="text-5xl mb-6 block animate-bounce-soft">📍</span>
          <h2 className="text-2xl font-bold text-white mb-6">Room Lobby</h2>

          <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 mb-6 hover-lift">
            <p className="text-slate-400 text-sm mb-2">Room Code</p>
            <p className="text-3xl font-mono font-bold text-brand-500">
              {roomCode}
            </p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 mb-6 hover-lift">
            <h3 className="text-sm font-semibold text-slate-300 mb-3">
              Players ({roomPlayers.length}/2)
            </h3>
            <div className="space-y-2">
              {roomPlayers.map((player, idx) => (
                <div
                  key={player.id}
                  className="flex justify-between bg-slate-700/50 px-3 py-2 rounded hover:bg-slate-700 transition-smooth"
                  style={{
                    animation: 'fadeIn 0.3s ease-out forwards',
                    animationDelay: `${idx * 0.1}s`,
                    opacity: 0,
                  }}
                >
                  <span className="text-white text-sm">{player.name}</span>
                  <span className="text-xs text-slate-400">{player.status}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {canStart ? (
              <Button className="w-full" onClick={handleStartRoomMatch}>
                Start Match
              </Button>
            ) : (
              <Button className="w-full" disabled>
                Waiting ({roomPlayers.length}/2)
              </Button>
            )}
            <Button className="w-full" variant="ghost" onClick={handleLeaveRoom}>
              Leave
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === "playing" && challenge) {
    return (
      <div className="h-[calc(100vh-56px)] flex overflow-hidden animate-fade-in">
        <div className="w-2/5 flex-shrink-0 flex flex-col border-r border-slate-800">
          <div className="p-5 border-b border-slate-800 hover:bg-dark-850/50 transition-smooth">
            <h2 className="text-lg font-bold text-white mb-2">
              {challenge.title}
            </h2>
            <div className="flex gap-2">
              <DifficultyBadge difficulty={challenge.difficulty} />
              <span className="text-xs text-slate-500">
                ⭐ {challenge.xpReward}
              </span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-5">
            <p className="text-slate-300 text-sm">{challenge.description}</p>
          </div>
        </div>

        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 hover:bg-dark-850/50 transition-smooth">
            <span className="text-xs text-slate-500">{challenge.category}</span>
            <span className="text-sm font-mono font-bold text-brand-400 animate-pulse-soft">
              {timer.format()}
            </span>
            <Button size="sm" onClick={handleSubmit} disabled={!code.trim()}>
              Submit
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {error && <Alert variant="error" className="animate-slide-in">{error}</Alert>}
            <CodeEditor
              value={code}
              onChange={setCode}
              language={challenge.category}
              readOnly={result !== null}
              minHeight={400}
            />
            {result && (
              <div className="mt-4 p-4 bg-slate-800 rounded animate-slide-in">{result.message}</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return <Loader message="Loading..." />;
};
