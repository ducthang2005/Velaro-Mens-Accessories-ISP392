import { Gem, Headphones, RefreshCw } from "lucide-react";

const benefits = [
    { icon: Gem, label: "Chất lượng tuyển chọn" },
    { icon: RefreshCw, label: "Đổi trả dễ dàng" },
    { icon: Headphones, label: "Hỗ trợ tận tâm" },
];

export default function BenefitsStrip() {
    return (
        <section className="border-y border-[#ded8ce] bg-[#fbf9f5] px-4 sm:px-6 dark:border-white/10 dark:bg-[#1a1917]">
            <div className="mx-auto grid max-w-[1320px] divide-y divide-[#ded8ce] sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:divide-white/10">
                {benefits.map(({ icon: Icon, label }) => (
                    <div key={label} className="flex items-center justify-center gap-3 sm:gap-5 px-4 sm:px-6 py-3.5 sm:py-5 text-[#373a3c] dark:text-[#eee8df]">
                        <Icon className="h-5 w-5 sm:h-7 sm:w-7 text-[#b0874e] stroke-[1.5] shrink-0" />
                        <span className="text-xs sm:text-sm font-medium">{label}</span>
                    </div>
                ))}
            </div>
        </section>
    );
}
