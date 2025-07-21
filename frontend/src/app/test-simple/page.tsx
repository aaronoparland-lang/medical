export default function TestSimplePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full p-6 bg-white rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold text-green-600 mb-4">
          ✅ Frontend Working!
        </h1>
        <p className="text-gray-600 mb-4">
          This is a simple test page to verify the frontend is working correctly.
        </p>
        <div className="space-y-2">
          <p className="text-sm">
            <strong>Status:</strong> <span className="text-green-600">Online</span>
          </p>
          <p className="text-sm">
            <strong>Timestamp:</strong> {new Date().toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}
