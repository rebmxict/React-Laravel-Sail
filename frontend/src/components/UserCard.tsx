type Props = {
  name: string;
  email: string;
  photoUrl?: string;
  onClick?: () => void;
};

function avatarGradient(name: string) {
  const GRADIENTS = [
    "from-sky-200 to-indigo-200",
    "from-emerald-200 to-teal-300",
    "from-rose-200 to-pink-300",
    "from-amber-200 to-orange-300",
    "from-purple-200 to-fuchsia-300",
    "from-lime-200 to-emerald-200",
    "from-cyan-200 to-sky-300",
    "from-slate-200 to-gray-300",
  ];
  const ch = (name?.trim()?.[0] || "A").toUpperCase();
  const idx = (ch.charCodeAt(0) - 65 + 26) % 26;
  return GRADIENTS[idx % GRADIENTS.length];
}

export default function UserCard({ name, email, photoUrl, onClick }: Props) {
  const initials =
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  return (
    <button
      onClick={onClick}
      className="glass w-full p-6 rounded-2xl flex flex-col items-center text-center gap-3 cursor-pointer transition
                 hover:-translate-y-0.5 focus:outline-none focus:ring-4 ring-blue-200"
    >
      {photoUrl ? (
        <img
          src={photoUrl}
          alt={name}
          className="h-20 w-20 rounded-full object-cover border border-white/60 shadow"
        />
      ) : (
        <div
          className={`h-20 w-20 rounded-full grid place-items-center bg-gradient-to-br ${avatarGradient(
            name
          )} text-slate-800 text-xl font-semibold shadow border border-white/60`}
        >
          {initials}
        </div>
      )}

      <div className="min-w-0">
        <div className="font-semibold text-lg">{name}</div>
        <div className="text-sm text-slate-600 truncate max-w-[16rem]">{email}</div>
      </div>
    </button>
  );
}
