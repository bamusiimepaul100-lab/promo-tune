import React, { useState, useEffect } from "react";
import { Match } from "../types";
import { useAuth } from "../contexts/useAuth";
import { db } from "../config/firebase";
import { addDoc, collection } from "firebase/firestore";
import { toast } from "react-hot-toast";

type MakeABetContent = {
  id: string;
  matches: Match[];
  title: string;
  description: string;
  reward?: number;
};

type Props = {
  matches: MakeABetContent[];
  claimed?: boolean;
};

const MakeABetMatches: React.FC<Props> = ({ matches, claimed }) => {
  const allMatches = matches.flatMap((item) =>
    item.matches.map((m) => ({
      ...m,
      _key: `${item.id}_${m.teamA}_${m.teamB}_${m.matchTime}`,
      parentId: item.id,
      reward: item.reward || 0,
      title: item.title,
    }))
  );

  const { userProfile, updateUserProfile } = useAuth();
  const [userPicks, setUserPicks] = useState<{ [matchKey: string]: string }>({});
  const [rewardClaimed, setRewardClaimed] = useState(false);
  const [showSlip, setShowSlip] = useState(false);

  const allPicked =
    allMatches.length > 0 && Object.keys(userPicks).length === allMatches.length;

  // Sync claimed prop → state
  useEffect(() => {
    setRewardClaimed(!!claimed);
  }, [claimed]);

  // Show slip when all matches picked
  useEffect(() => {
    if (allPicked) setShowSlip(true);
  }, [allPicked]);

  const handlePick = (matchKey: string, pick: string) => {
    setUserPicks((prev) => ({ ...prev, [matchKey]: pick }));
  };

  const handleClaimReward = async () => {
    if (!userProfile)
      return toast.error("You must be logged in to claim reward.");

    const totalReward = matches.reduce(
      (sum, item) => sum + (item.reward || 0),
      0
    );

    try {
      await updateUserProfile({ coins: userProfile.coins + totalReward });

      await addDoc(collection(db, "users", userProfile.id, "coinHistory"), {
        amount: totalReward,
        type: "earned",
        description: `Reward from Make a Bet: ${matches
          .map((m) => m.title)
          .join(", ")}`,
        contentId: matches.map((m) => m.id).join(","),
        createdAt: new Date(),
      });

      setRewardClaimed(true);
      toast.success(`Reward claimed! You earned ${totalReward} coins.`);
    } catch {
      toast.error("Failed to claim reward");
    }
  };

  return (
    <div className="space-y-6">
      {/* Show unpicked matches only if slip is not shown */}
      {!showSlip &&
        allMatches
          .filter((m) => !userPicks[m._key])
          .map((match) => (
            <div
              key={match._key}
              className="bg-gray-900 rounded-2xl p-5 shadow-md border border-gray-800"
            >
              {/* Match Info */}
              <div className="flex justify-between items-center mb-3">
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {match.teamA} <span className="text-gray-400">vs</span>{" "}
                    {match.teamB}
                  </h3>
                  <p className="text-sm text-gray-400">{match.matchTime}</p>
                </div>
              </div>

              {/* Odds Grid */}
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => handlePick(match._key, "A")}
                  className="py-3 rounded-xl font-semibold text-sm bg-gray-800 text-gray-200 hover:bg-blue-600 hover:text-white"
                >
                  {match.teamA} <br /> {match.oddsA}
                </button>

                <button
                  onClick={() => handlePick(match._key, "draw")}
                  className="py-3 rounded-xl font-semibold text-sm bg-gray-800 text-gray-200 hover:bg-blue-600 hover:text-white"
                >
                  Draw <br /> {match.drawOdd}
                </button>

                <button
                  onClick={() => handlePick(match._key, "B")}
                  className="py-3 rounded-xl font-semibold text-sm bg-gray-800 text-gray-200 hover:bg-blue-600 hover:text-white"
                >
                  {match.teamB} <br /> {match.oddsB}
                </button>
              </div>

              {/* Optional: Over/Under row */}
              <div className="grid grid-cols-2 gap-3 mt-3">
                <button
                  onClick={() => handlePick(match._key, "over")}
                  className="py-2 rounded-xl font-semibold text-sm bg-gray-800 text-gray-200 hover:bg-green-600 hover:text-white"
                >
                  Over {match.overOdd}
                </button>
                <button
                  onClick={() => handlePick(match._key, "under")}
                  className="py-2 rounded-xl font-semibold text-sm bg-gray-800 text-gray-200 hover:bg-red-600 hover:text-white"
                >
                  Under {match.underOdd}
                </button>
              </div>
            </div>
          ))}

      {/* Picks Slip stays visible after all picks are made */}
      {showSlip && (
        <div className="bg-gray-800 rounded-2xl p-5 shadow-lg border border-gray-700">
          <h2 className="text-xl font-bold text-white mb-4">Your Bet Slip</h2>
          <ul className="space-y-4">
            {allMatches
              .filter((m) => userPicks[m._key])
              .map((match) => {
                const pick = userPicks[match._key];
                return (
                  <li
                    key={match._key}
                    className="bg-gray-900 p-4 rounded-xl border border-gray-700"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-semibold text-white">
                          {match.teamA}{" "}
                          <span className="text-gray-400">vs</span>{" "}
                          {match.teamB}
                        </p>
                        <p className="text-xs text-gray-400">
                          {match.matchTime}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          const newPicks = { ...userPicks };
                          delete newPicks[match._key];
                          setUserPicks(newPicks);
                          setShowSlip(false);
                        }}
                        className="text-xs px-2 py-1 rounded bg-red-600 text-white"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="mt-2">
                      <span className="text-blue-400 font-bold">
                        {pick === "A" && `${match.teamA} (${match.oddsA})`}
                        {pick === "B" && `${match.teamB} (${match.oddsB})`}
                        {pick === "draw" && `Draw (${match.drawOdd})`}
                        {pick === "over" && `Over (${match.overOdd})`}
                        {pick === "under" && `Under (${match.underOdd})`}
                      </span>
                    </div>
                  </li>
                );
              })}
          </ul>

          {/* Action button */}
          <button
            className="w-full mt-5 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
            disabled={rewardClaimed}
            onClick={handleClaimReward}
          >
            {rewardClaimed ? "Reward Claimed" : "Claim Reward"}
          </button>
        </div>
      )}
    </div>
  );
};

export default MakeABetMatches;
