import { ConnectButton } from "./ConnectButton";

export function Navbar() {
  return (
    <nav className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold">B</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900 tracking-tight">Balance Manager</h1>
      </div>
      <div className="flex items-center gap-4">
        <ConnectButton />
      </div>
    </nav>
  );
}
