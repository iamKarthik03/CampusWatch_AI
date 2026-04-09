import { CheckCircle } from "lucide-react";

const steps = ["Pending", "Assigned", "In Progress", "Resolved"];

export default function StatusTimeline({ history = [] }) {

  const getStatusIndex = (status) => steps.indexOf(status);

  return (
    <div className="flex items-center justify-between mt-6">

      {steps.map((step, i) => {
        const completed = history.some(h => h.status === step);

        return (
          <div key={step} className="flex-1 flex flex-col items-center">

            {/* Circle */}
            <div
              className={`w-10 h-10 flex items-center justify-center rounded-full border-2 ${
                completed
                  ? "bg-green-500 border-green-500"
                  : "border-gray-500"
              }`}
            >
              {completed && <CheckCircle size={18} />}
            </div>

            {/* Label */}
            <p className="text-xs mt-2 text-center">{step}</p>

            {/* Line */}
            {i !== steps.length - 1 && (
              <div className="w-full h-[2px] bg-gray-600 mt-2" />
            )}
          </div>
        );
      })}
    </div>
  );
}