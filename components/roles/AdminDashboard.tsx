import GrantRoleForm from "@/components/admin/GrantRoleForm";
import RevokeRoleForm from "../admin/RevokeRoleForm";

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div className="bg-red-900/20 p-6 rounded-2xl border border-red-800">
        <h2 className="text-2xl font-bold text-red-400 mb-2">
          🛡️ Super Admin Panel
        </h2>
        <p className="text-gray-400">Manage system access and permissions.</p>
      </div>

      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 h-fit">
        <h3 className="font-bold text-white mb-4">ℹ️ Role Guide</h3>
        <ul className="space-y-3 text-sm text-gray-300">
          <li className="flex items-start gap-2">
            <span className="text-blue-400 font-bold">👑 CREATOR:</span>
            Can create new salary streams & deposit tokens. (For Employers)
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-400 font-bold">🕵️ AUDITOR:</span>
            Can inspect progress and release milestone bonuses. (For 3rd Party)
          </li>
          <li className="flex items-start gap-2">
            <span className="text-red-400 font-bold">🛡️ ADMIN:</span>
            Can manage all roles. (You are here)
          </li>
        </ul>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        {/* Cột trái: Form cấp quyền */}
        <GrantRoleForm />
        <RevokeRoleForm />

        {/* Cột phải: Thông tin hướng dẫn hoặc List Admin */}
      </div>
    </div>
  );
}
