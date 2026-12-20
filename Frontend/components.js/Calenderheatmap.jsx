// import { useEffect, useState } from 'react';
// import axiosclient from "../axiosclient"

// const CalendarHeatmap = ({ userId }) => {
//     const [activityData, setActivityData] = useState({});
//     const [loading, setLoading] = useState(true);

//     useEffect(() => {
//         const fetchActivityData = async () => {
//             try {
//                 const {data} = await axiosclient.get(`/user/activity/${userId}`);
//                 console.log(data,"data")
//                 setActivityData(data.activity || {});
//                 setLoading(false);
//             } catch (error) {
//                 console.error("Error fetching activity data:", error);
//                 setLoading(false);
//             }
//         };

//         fetchActivityData();
//     }, [userId]);



//     const generateHeatmap = () => {
//         const today = new Date();
//         today.setHours(0, 0, 0, 0);
//         const startDate = new Date(today);
//         startDate.setMonth(today.getMonth() - 11); 
        
//         const months = {};
//         let currentDate = new Date(startDate);
        
       
//         while (currentDate <= today) {
//             const month = currentDate.getMonth();
//             const year = currentDate.getFullYear();
//             const monthYear = `${year}-${month}`;
            
//             if (!months[monthYear]) {
//                 months[monthYear] = {
//                     name: currentDate.toLocaleString('default', { month: 'short' }),
//                     days: []
//                 };
//             }
            
//             const dateStr = currentDate.toISOString().split('T')[0];
//             months[monthYear].days.push({
//                 date: new Date(currentDate),
//                 dateStr,
//                 hasActivity: activityData[dateStr] || false
//             });
            
 
//             currentDate = new Date(currentDate);
//             currentDate.setDate(currentDate.getDate() + 1);
//         }
        
//         return (
//             <div className="overflow-x-auto py-2">
//                 <div className="flex gap-1">
//                     {Object.entries(months).map(([monthYear, monthData]) => (
//                         <div key={monthYear} className="flex flex-col items-center">
//                             <div className="text-xs font-medium mb-1 h-4">
//                                 {monthData.name}
//                             </div>
//                             <div className="grid grid-rows-7 gap-1">
//                                 {monthData.days.map((day, id) => (
//                                     <div 
//                                         key={id}
//                   className={`w-3 h-3 rounded-sm ${day.hasActivity ? 'bg-green-500' : 'bg-gray-200'}`}
//  data-tip={`${day.date.toLocaleDateString()}: ${day.hasActivity ? 'Submitted solution(s)' : 'No submissions'}`}
//                                     />
//                                 ))}
//                             </div>
//                         </div>
//                     ))}
//                 </div>
//             </div>
//         );
//     };

//     if (loading) return <div className="skeleton w-full h-32"></div>;

//     return (
//         <div className="bg-base-100 p-4 rounded-lg shadow">
//             <h3 className="text-lg font-semibold mb-2">Submission Activity</h3>
//             {generateHeatmap()}
//             <div className="flex justify-end mt-3 gap-4 text-xs">
//                 <div className="flex items-center">
//                     <div className="w-3 h-3 bg-green-500 mr-1 rounded-sm"></div>
//                     <span>Submitted</span>
//                 </div>
//                 <div className="flex items-center">
//                     <div className="w-3 h-3 bg-gray-200 mr-1 rounded-sm"></div>
//                     <span>No activity</span>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default CalendarHeatmap;
import { useEffect, useState } from 'react';
import axiosclient from "../axiosclient"; // Ensure this path is correct

const CalendarHeatmap = ({ userId }) => {
    const [activityData, setActivityData] = useState({});
    const [loading, setLoading] = useState(true);
    const [monthsToDisplay, setMonthsToDisplay] = useState([]);

    useEffect(() => {
        
        const fetchActivityData = async () => {
            setLoading(true);
            try {
                
                const { data } = await axiosclient.get(`/user/activity/${userId}`);
                setActivityData(data.activity || {});
            } catch (error) {
                console.error("Error fetching activity data:", error);
            } finally {
                setLoading(false);
            }
        };

        if (userId) {
            fetchActivityData();
        }
    }, [userId]);

    useEffect(() => {
        // Step 2: Process the fetched data into a structured array of months
        if (loading) return;

        const today = new Date();
        const generatedMonths = [];

        // Generate the last 12 months, starting from the current month
        for (let i = 0; i < 12; i++) {
            const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const year = date.getFullYear();
            const monthIndex = date.getMonth();
            const monthName = date.toLocaleString('default', { month: 'long' });

            const firstDayOfMonth = new Date(year, monthIndex, 1).getDay(); // 0=Sunday, 1=Monday...
            const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

            const daysInGrid = [];

            // Add placeholder divs for days before the 1st of the month
            for (let j = 0; j < firstDayOfMonth; j++) {
                daysInGrid.push({ isPlaceholder: true, key: `placeholder-${i}-${j}` });
            }

            // Add the actual days of the month
            for (let day = 1; day <= daysInMonth; day++) {
                const currentDate = new Date(year, monthIndex, day);
                const dateStr = currentDate.toISOString().split('T')[0];
                const activityCount = activityData[dateStr] || 0;
                const isToday = today.toDateString() === currentDate.toDateString();

                daysInGrid.push({
                    date: day,
                    activityCount,
                    isToday,
                    isPlaceholder: false,
                    key: dateStr,
                    fullDate: currentDate
                });
            }
            generatedMonths.push({ year, monthName, days: daysInGrid });
        }
        setMonthsToDisplay(generatedMonths);

    }, [activityData, loading]);

    // Function to get styling based on activity: hollow when empty, green when question is done
    const getBoxStyle = (day) => {
        const hasSolved = Boolean(day.activityCount) && (typeof day.activityCount === 'number' ? day.activityCount > 0 : true);
        if (hasSolved) {
            return 'bg-emerald-500 border border-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.4)]';
        }
        return 'bg-transparent border border-zinc-600/50 hover:border-zinc-400 transition-colors';
    };
    
    // Show a loading skeleton while fetching data
    if (loading) {
        return <div className="skeleton w-full h-64"></div>;
    }

    return (
        <div className="bg-base-100 p-4 rounded-lg shadow-xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
                <h3 className="text-xl font-bold mb-2 sm:mb-0">Contribution Activity</h3>
                {/* Legend: Hollow vs Solved Green */}
                <div className="flex items-center gap-4 text-xs">
                    <div className="flex items-center gap-1.5">
                        <div className="w-3.5 h-3.5 rounded-sm bg-transparent border border-zinc-600/50"></div>
                        <span className="text-base-content/70">No Activity</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-3.5 h-3.5 rounded-sm bg-emerald-500 border border-emerald-400"></div>
                        <span className="text-base-content/90 font-semibold">Solved</span>
                    </div>
                </div>
            </div>

            {/* Grid for displaying monthly calendars */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {monthsToDisplay.map(month => (
                    <div key={`${month.monthName}-${month.year}`} className="bg-base-200 p-3 rounded-lg">
                        <h4 className="font-semibold text-center mb-2">{month.monthName} {month.year}</h4>
                        {/* Day of the week headers */}
                        <div className="grid grid-cols-7 gap-1 text-center text-xs text-base-content/70">
                            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => <div key={day}>{day}</div>)}
                        </div>
                        {/* Days grid - Hollow boxes without dates inside, marked green when solved */}
                        <div className="grid grid-cols-7 gap-1.5 mt-2">
                            {month.days.map(day => {
                                if (day.isPlaceholder) {
                                    return <div key={day.key}></div>; // Empty div for placeholder
                                }
                                const hasSolved = Boolean(day.activityCount) && (typeof day.activityCount === 'number' ? day.activityCount > 0 : true);
                                const tooltipText = hasSolved
                                    ? `Problem solved on ${day.fullDate.toLocaleDateString()}`
                                    : `${day.fullDate.toLocaleDateString()}: No submission`;

                                return (
                                    <div key={day.key} className="tooltip w-full" data-tip={tooltipText}>
                                        <div className={`w-full aspect-square rounded-sm ${getBoxStyle(day)} ${day.isToday ? 'ring-1 ring-yellow-400' : ''}`} />
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CalendarHeatmap;