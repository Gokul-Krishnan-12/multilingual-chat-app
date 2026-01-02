type Props = {
  title: string;
};

export default function HistoryItem({ title }: Props) {
  return (
    <div className="mb-2 px-3 py-2 rounded-lg cursor-pointer
      bg-white hover:bg-gray-100
      dark:bg-[#1e1f25] dark:hover:bg-[#23242b]
      text-gray-900 dark:text-gray-200">
      {title}
    </div>
  );
}
