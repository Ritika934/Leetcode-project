function StreakCounter({ streak }) {
    return (
        <div className="flex items-center bg-yellow-100 border border-yellow-300 text-black rounded-xl p-4 shadow-[0_0_15px_rgba(250,204,21,0.18)]">
            <div className="mr-3">
                <svg className="w-8 h-8 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
                    <path
                        fillRule="evenodd"
                        d="M11.707 4.293a1 1 0 010 1.414L9.414 8l2.293 2.293a1 1 0 01-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0z"
                        clipRule="evenodd"
                    />
                    <path
                        fillRule="evenodd"
                        d="M4 8a1 1 0 011-1h6a1 1 0 110 2H5a1 1 0 01-1-1z"
                        clipRule="evenodd"
                    />
                    <path
                        fillRule="evenodd"
                        d="M8 16a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L5.707 8.293a1 1 0 00-1.414 1.414L7.586 12l-3.293 3.293a1 1 0 101.414 1.414L9 13.414V17a1 1 0 102 0v-3.586l2.293 2.293a1 1 0 001.414-1.414L10.414 12l3.293-3.293a1 1 0 00-1.414-1.414L11 10.586V7z"
                        clipRule="evenodd"
                    />
                </svg>
            </div>
            <div>
                <p className="text-sm font-semibold text-amber-900">Current Streak</p>
                <p className="text-2xl font-black text-amber-700">
                    {streak || 0} {streak === 1 ? 'day' : 'days'}
                </p>
                <p className="text-xs text-amber-800/80 mt-0.5 font-medium">
                    Keep solving to maintain your streak!
                </p>
            </div>
        </div>
    );
}

export default StreakCounter;
