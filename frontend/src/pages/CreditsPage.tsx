import { motion } from "framer-motion";
import { CheckCircle2, Coins } from "lucide-react";
import { useState } from "react";
import { useUser } from "../context/UserContext";

const PACKAGES = [
  { id: "basic", amount: 100, price: 10, bonus: 0 },
  { id: "pro", amount: 500, price: 45, bonus: 50, popular: true },
  { id: "elite", amount: 1200, price: 100, bonus: 200 },
];

export function CreditsPage() {
  const { credits, addCredits } = useUser();
  const [purchaseSuccess, setPurchaseSuccess] = useState<string | null>(null);

  const handlePurchase = (amount: number, bonus: number) => {
    const total = amount + bonus;
    addCredits(total);
    setPurchaseSuccess(`Successfully added ${total} credits to your account!`);
    setTimeout(() => setPurchaseSuccess(null), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 pt-12 pb-24">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold mb-4 tracking-tight text-zinc-50">
          Purchase Credits
        </h1>
        <p className="text-zinc-400 max-w-xl mx-auto">
          Top up your Lumina account to enroll in premium courses without entering
          your card details every time.
        </p>
        <div className="mt-6 inline-flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-6 py-3 rounded-full">
          <span className="text-zinc-400">Current Balance:</span>
          <span className="text-xl font-bold text-white flex items-center gap-2">
            <Coins className="w-5 h-5" /> {credits}
          </span>
        </div>
      </div>

      {purchaseSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md mx-auto mb-8 bg-green-500/10 border border-green-500/20 text-green-400 p-4 rounded-xl flex items-center justify-center gap-3"
        >
          <CheckCircle2 className="w-5 h-5" />
          <p className="text-sm font-medium">{purchaseSuccess}</p>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {PACKAGES.map((pkg, index) => (
          <motion.div
            key={pkg.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
            className={`relative bg-zinc-900 border ${
              pkg.popular ? "border-zinc-500" : "border-zinc-800"
            } rounded-2xl p-8 flex flex-col hover:border-zinc-600 transition-all duration-300`}
          >
            {pkg.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-zinc-100 text-zinc-900 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                Most Popular
              </div>
            )}
            <div className="mb-8">
              <h3 className="text-2xl font-bold flex items-center gap-2 mb-2">
                <Coins className="w-6 h-6 text-zinc-400" />
                {pkg.amount} Credits
              </h3>
              {pkg.bonus > 0 ? (
                <p className="text-sm text-green-400 font-medium">
                  + {pkg.bonus} Bonus Credits Free
                </p>
              ) : (
                <p className="text-sm text-zinc-500 font-medium">Standard Package</p>
              )}
            </div>
            <div className="mt-auto">
              <div className="text-4xl font-bold mb-6">${pkg.price}</div>
              <button
                onClick={() => handlePurchase(pkg.amount, pkg.bonus)}
                className={`w-full py-3 px-4 rounded-xl font-semibold transition-colors duration-200 ${
                  pkg.popular
                    ? "bg-white text-zinc-950 hover:bg-zinc-200"
                    : "bg-zinc-800 text-white hover:bg-zinc-700"
                }`}
              >
                Purchase Now
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
