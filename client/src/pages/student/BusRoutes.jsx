import { useState, useEffect } from 'react';
import studentService from '../../services/studentService';
import { Bus, Clock, MapPin, User, Phone } from 'lucide-react';

const BusRoutes = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const res = await studentService.getBusRoutes();
        setRoutes(res);
      } catch (err) {
        console.error('Failed to load bus routes:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRoutes();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-3 border-primary-600/30 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Campus Transport & Bus Routes</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Official college bus schedules, designated pickup points, and timing.
        </p>
      </div>

      {/* Routes Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {routes.map((route) => (
          <div key={route._id} className="card p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono font-bold px-2 py-1 rounded-md bg-primary-100 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300">
                  Route {route.routeNumber}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                  {route.vehicleNumber}
                </span>
              </div>

              <h3 className="font-bold text-base text-gray-900 dark:text-white">
                {route.routeName}
              </h3>

              {/* Timing Banner */}
              <div className="grid grid-cols-2 gap-2 my-3 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/60 text-center">
                <div>
                  <span className="text-[10px] text-gray-400 block uppercase">Morning Pickup</span>
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                    {route.startTime} AM
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 block uppercase">Evening Return</span>
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                    {route.returnTime} PM
                  </span>
                </div>
              </div>

              {/* Stops Timeline */}
              <div className="mt-4">
                <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Stops & Estimated Times
                </p>
                <div className="space-y-2.5 relative pl-4 border-l-2 border-primary-200 dark:border-primary-900 ml-1.5">
                  {route.stops?.map((stop, sIdx) => (
                    <div key={sIdx} className="relative">
                      <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-primary-600 border-2 border-white dark:border-gray-900" />
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-gray-800 dark:text-gray-200">
                          {stop.stopName}
                        </span>
                        <span className="font-mono text-[11px] text-gray-400">{stop.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Driver Contact */}
            {route.driverName && (
              <div className="mt-5 pt-3 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400 flex items-center justify-between">
                <span>Driver: {route.driverName}</span>
                <span className="text-primary-600 dark:text-primary-400 font-medium">In Service</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default BusRoutes;
