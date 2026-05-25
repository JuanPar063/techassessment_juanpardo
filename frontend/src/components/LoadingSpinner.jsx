export default function LoadingSpinner({ fullscreen = false }) {
  const spinner = (
    <div className="flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 bg-white/70 flex items-center justify-center z-50">
        {spinner}
      </div>
    );
  }
  return spinner;
}
