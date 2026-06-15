import React, { useState, useEffect } from "react";
import hamyak from "../assets/hamyak.png";

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

export default function Hamster() {
  const MAX_PLAYER = 100;
  const MAX_ENEMY = 120;

  const [playerHP, setPlayerHP] = useState(MAX_PLAYER);
  const [enemyHP, setEnemyHP] = useState(MAX_ENEMY);
  const [coins, setCoins] = useState(0);
  const [log, setLog] = useState([]);
  const [specialCooldown, setSpecialCooldown] = useState(0);
  const [isBusy, setIsBusy] = useState(false);
  const [winner, setWinner] = useState(null);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    if (playerHP <= 0) setWinner("enemy");
    if (enemyHP <= 0) setWinner("player");
  }, [playerHP, enemyHP]);

  useEffect(() => {
    if (specialCooldown > 0) {
      const t = setTimeout(() => {
        setSpecialCooldown((v) => v - 1);
      }, 1000);

      return () => clearTimeout(t);
    }
  }, [specialCooldown]);

  const pushLog = (msg) => {
    setLog((prev) => [msg, ...prev].slice(0, 10));
  };

  const enemyAttack = async () => {
    await new Promise((r) => setTimeout(r, 700));

    const dmg = Math.floor(Math.random() * 13) + 6;

    setPlayerHP((hp) => {
      pushLog(`💥 Enemy hits for ${dmg}`);
      return clamp(hp - dmg, 0, MAX_PLAYER);
    });

    setShake(true);
    setTimeout(() => setShake(false), 300);

    setIsBusy(false);
  };

  const playerAction = (action) => {
    if (isBusy || winner) return;

    setIsBusy(true);

    if (action === "attack") {
      const dmg = Math.floor(Math.random() * 8) + 6;

      setEnemyHP((hp) => {
        pushLog(`⚔️ Attack ${dmg}`);
        return clamp(hp - dmg, 0, MAX_ENEMY);
      });

      setCoins((c) => c + 1);
    }

    if (action === "special") {
      if (specialCooldown > 0) {
        pushLog("⏳ Special cooldown");
        setIsBusy(false);
        return;
      }

      const dmg = Math.floor(Math.random() * 26) + 20;

      setEnemyHP((hp) => {
        pushLog(`🔥 Special ${dmg}`);
        return clamp(hp - dmg, 0, MAX_ENEMY);
      });

      setCoins((c) => c + 3);
      setSpecialCooldown(5);
    }

    if (action === "heal") {
      if (coins < 3) {
        pushLog("❌ Need 3 coins");
        setIsBusy(false);
        return;
      }

      const heal = Math.floor(Math.random() * 11) + 12;

      setPlayerHP((hp) => {
        pushLog(`💚 Heal ${heal}`);
        return clamp(hp + heal, 0, MAX_PLAYER);
      });

      setCoins((c) => c - 3);
    }

    setTimeout(() => {
      if (!winner && enemyHP > 0) {
        enemyAttack();
      } else {
        setIsBusy(false);
      }
    }, 700);
  };

  const reset = () => {
    setPlayerHP(MAX_PLAYER);
    setEnemyHP(MAX_ENEMY);
    setCoins(0);
    setLog([]);
    setSpecialCooldown(0);
    setWinner(null);
    setIsBusy(false);
  };

  const pct = (cur, max) => Math.round((cur / max) * 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">

        <div className="mb-8 text-center">
          <h1 className="text-3xl lg:text-5xl font-bold">
            🐹 Hamster Battle Arena
          </h1>

          <p className="text-gray-400 mt-2">
            Fight, collect coins and defeat your enemy.
          </p>
        </div>

        <div className="grid lg:grid-cols-[1fr_420px_1fr] gap-8 items-center">

          {/* PLAYER */}
          <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl p-6">

            <h2 className="text-xl font-bold mb-4 text-green-400">
              Player
            </h2>

            <div className="text-4xl font-bold">
              {playerHP}
              <span className="text-gray-500 text-xl">
                /{MAX_PLAYER}
              </span>
            </div>

            <div className="h-5 bg-slate-800 rounded-full mt-4 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-400 to-green-600 transition-all duration-500 shadow-lg shadow-green-500/50"
                style={{
                  width: `${pct(playerHP, MAX_PLAYER)}%`,
                }}
              />
            </div>

            <div className="mt-4 text-gray-400">
              Heal costs 3 coins
            </div>
          </div>

          {/* CENTER */}
          <div className="flex flex-col items-center">

            <div
              className={`
                relative rounded-full
                bg-indigo-500/10
                p-6
                shadow-[0_0_100px_rgba(99,102,241,.45)]
                ${shake ? "animate-pulse" : ""}
              `}
            >
              <img
                src={hamyak}
                alt=""
                onClick={() => {
                  setCoins((c) => c + 1);
                  pushLog("🪙 +1 coin");
                }}
                className="
                  w-56 h-56 lg:w-80 lg:h-80
                  object-contain
                  cursor-pointer
                  transition-all
                  duration-200
                  hover:scale-105
                  active:scale-95
                "
              />

              {winner && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-black/70 backdrop-blur-lg px-6 py-3 rounded-xl text-2xl font-bold">
                    {winner === "player"
                      ? "🏆 Victory"
                      : "💀 Defeat"}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 text-3xl font-bold text-yellow-400">
              🪙 {coins}
            </div>

            <div className="grid grid-cols-3 gap-3 mt-6 w-full">

              <button
                disabled={isBusy || winner}
                onClick={() => playerAction("attack")}
                className="
                  bg-indigo-600
                  hover:bg-indigo-700
                  disabled:opacity-50
                  py-3 rounded-xl
                  font-semibold
                  transition
                "
              >
                Attack
              </button>

              <button
                disabled={
                  isBusy ||
                  specialCooldown > 0 ||
                  winner
                }
                onClick={() => playerAction("special")}
                className="
                  bg-pink-600
                  hover:bg-pink-700
                  disabled:opacity-50
                  py-3 rounded-xl
                  font-semibold
                  transition
                "
              >
                {specialCooldown > 0
                  ? `CD ${specialCooldown}`
                  : "Special"}
              </button>

              <button
                disabled={
                  isBusy ||
                  coins < 3 ||
                  winner
                }
                onClick={() => playerAction("heal")}
                className="
                  bg-green-600
                  hover:bg-green-700
                  disabled:opacity-50
                  py-3 rounded-xl
                  font-semibold
                  transition
                "
              >
                Heal
              </button>

            </div>
          </div>

          {/* ENEMY */}
          <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl p-6">

            <h2 className="text-xl font-bold mb-4 text-red-400">
              Enemy
            </h2>

            <div className="text-4xl font-bold">
              {enemyHP}
              <span className="text-gray-500 text-xl">
                /{MAX_ENEMY}
              </span>
            </div>

            <div className="h-5 bg-slate-800 rounded-full mt-4 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-400 to-red-600 transition-all duration-500 shadow-lg shadow-red-500/50"
                style={{
                  width: `${pct(enemyHP, MAX_ENEMY)}%`,
                }}
              />
            </div>

            <div className="mt-4 text-gray-400">
              Random damage every turn
            </div>
          </div>
        </div>

        {/* LOG */}
        <div className="grid lg:grid-cols-2 gap-6 mt-10">

          <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl p-6">

            <h3 className="font-bold text-lg mb-4">
              Battle Log
            </h3>

            <div className="h-64 overflow-auto space-y-2">
              {log.length === 0 ? (
                <p className="text-gray-500">
                  No actions yet...
                </p>
              ) : (
                log.map((item, i) => (
                  <div
                    key={i}
                    className="bg-black/20 rounded-lg p-2"
                  >
                    {item}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl p-6">

            <h3 className="font-bold text-lg mb-4">
              Game Info
            </h3>

            <ul className="space-y-3 text-gray-300">
              <li>🪙 Tap hamster for coins</li>
              <li>⚔️ Attack earns coin</li>
              <li>🔥 Special earns 3 coins</li>
              <li>💚 Heal costs 3 coins</li>
              <li>🏆 Reduce enemy HP to 0</li>
            </ul>

            {winner && (
              <button
                onClick={reset}
                className="
                  mt-6
                  w-full
                  bg-yellow-500
                  hover:bg-yellow-400
                  text-black
                  font-bold
                  py-3
                  rounded-xl
                  transition
                "
              >
                Play Again
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}