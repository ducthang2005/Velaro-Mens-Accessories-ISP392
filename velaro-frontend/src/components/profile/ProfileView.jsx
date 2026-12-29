import { User, Phone, Users, Calendar, Mail, Pencil, KeyRound, ShieldCheck } from "lucide-react";

function formatDateVN(dateStr) {
  if (!dateStr) return null;
  const match = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return String(dateStr);
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function formatGenderVN(gender) {
  const normalized = gender?.toLowerCase();
  if (normalized === "male") return "Nam";
  if (normalized === "female") return "Nữ";
  if (normalized === "other") return "Khác";
  return null;
}

export default function ProfileView({ profile, onEditClick, onChangePasswordClick }) {
  const infoItems = [
    { key: "fullName", label: "Họ và tên", value: profile.fullName || null, Icon: User },
    { key: "phone", label: "Số điện thoại", value: profile.phone || null, Icon: Phone },
    { key: "gender", label: "Giới tính", value: formatGenderVN(profile.gender), Icon: Users },
    { key: "dateOfBirth", label: "Ngày sinh", value: formatDateVN(profile.dateOfBirth), Icon: Calendar },
  ];

  return (
    <div className="w-full text-textPrimary">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-borderColor/80">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accentGold mb-1">
            Hồ sơ thành&nbsp;viên
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-textPrimary text-balance">
            Thông tin cá&nbsp;nhân
          </h2>
          <p className="text-xs sm:text-sm text-textSecondary mt-1 text-pretty">
            Quản lý thông tin liên hệ và bảo mật tài&nbsp;khoản của&nbsp;bạn.
          </p>
        </div>

        <button
          type="button"
          onClick={onEditClick}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-accentGold px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-black hover:bg-accentHover hover:text-white transition shadow-xs cursor-pointer whitespace-nowrap shrink-0"
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>Chỉnh sửa</span>
        </button>
      </div>

      {/* Info Cards Grid */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
        {infoItems.map(({ key, label, value, Icon }) => (
          <div
            key={key}
            className="flex items-start gap-3.5 rounded-xl border border-borderColor/80 bg-secondary/35 p-4 transition-colors hover:border-accentGold/40 hover:bg-secondary/55"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accentGold/12 text-accentGold">
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-textSecondary">
                {label}
              </p>
              {value ? (
                <p className="text-sm sm:text-[15px] font-semibold text-textPrimary mt-0.5 break-words">
                  {value}
                </p>
              ) : (
                <p className="text-sm italic text-textMuted mt-0.5">
                  Chưa cập nhật
                </p>
              )}
            </div>
          </div>
        ))}

        {/* Full-width Email Tile */}
        <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-borderColor/80 bg-secondary/35 p-4 transition-colors hover:border-accentGold/40 hover:bg-secondary/55">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accentGold/12 text-accentGold">
              <Mail className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-textSecondary">
                Địa chỉ email
              </p>
              <p className="text-sm sm:text-[15px] font-semibold text-textPrimary mt-0.5 break-all">
                {profile.email || "Chưa cập nhật"}
              </p>
            </div>
          </div>
          <span className="self-start sm:self-center rounded-full border border-accentGold/25 bg-accentGold/10 px-2.5 py-0.5 text-[10px] font-semibold text-accentGold whitespace-nowrap shrink-0">
            Email đăng nhập
          </span>
        </div>
      </div>

      {/* Account Security Section */}
      <div className="mt-7 pt-6 border-t border-borderColor/80">
        <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-textSecondary mb-3 text-balance">
          Bảo mật tài&nbsp;khoản
        </h3>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-borderColor/80 bg-secondary/30 p-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accentGold/12 text-accentGold">
              <KeyRound className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-textPrimary">
                Mật khẩu đăng&nbsp;nhập
              </p>
              <p className="text-xs text-textSecondary mt-0.5 text-pretty">
                Thay đổi mật khẩu định kỳ với xác thực OTP để bảo vệ tài&nbsp;khoản.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onChangePasswordClick}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-borderColor bg-primary px-4 py-2.5 text-xs font-semibold text-textPrimary hover:border-accentGold hover:text-accentGold transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Đổi mật khẩu</span>
          </button>
        </div>
      </div>
    </div>
  );
}
