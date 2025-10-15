import { Event, IDisconnectionLog, ParticipantType } from '../models/disconection-log-model.ts/disconnection-log-model';
import ERROR from '../middlewares/web_server/http-error';
import DisconnectionLogEntity from '../entities/disconnection-log-entity';
import { connectionLogRepository } from '../repositories';

/**
 * Get all call logs for a specific user with pagination and optional filters
 * @param {string} userId
 * @param {Object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @param {string} options.searchTag
 * @returns
 */
const updateConnectionLog = async (callId: string, participant: string, participantType: string, event: Event, time: string) => {
    const eventsArray = [Event.disconection, Event.reconnection]
    if (eventsArray.includes(event)) {

        if (event == Event.disconection) {
            const disconnectionLogEntity: DisconnectionLogEntity = new DisconnectionLogEntity(
                true,
                callId,
                participant,
                participantType,
                new Date(time).getTime(),
                null,
            )

            return await connectionLogRepository.addConnectionLog(disconnectionLogEntity)

        } else { // event == Event.reconnection
            const lastDisconnectionLog = await connectionLogRepository.findLastDisconnectionLog(participant);

            if (lastDisconnectionLog && lastDisconnectionLog._id) {
                let updateData = {
                    reconnectedOn: new Date(time).getTime()
                }
                return await connectionLogRepository.updateConnectionLog(lastDisconnectionLog._id, updateData)
            } else {
                throw new ERROR.NotFoundError("Failed to update! log not found")
            }
        }

    } else {
        throw new ERROR.InvalidInputError("Invalid event paramenter!")
    }
};

/**
 * Calculate total disconnected time during a call
 * @param callId 
 * @returns 
 */
const calculateTotalDisconnectedTime = async (callId: string) => {

    let disconectionLogs = await connectionLogRepository.findDisconnectionLogs(callId);
    if (disconectionLogs && disconectionLogs.length) {

        const [userLog, hostLog] = disconectionLogs.reduce<[IDisconnectionLog[], IDisconnectionLog[]]>(
            (result, logEntry) => {
                if (logEntry.participantType === ParticipantType.User) {
                    result[0].push(logEntry); // Add to typeA
                } else {
                    result[1].push(logEntry); // Add to others
                }
                return result;
            },
            [[], []] // Initial value for [typeA, others]
        );

        const allIntervals = [
            ...userLog.filter(interval => interval.reconnectedOn !== null),
            ...hostLog.filter(interval => interval.reconnectedOn !== null),
        ];

        const mergedIntervals = await mergeIntervals(allIntervals);

        // Sum up the durations of the merged intervals
        const totalDisconnectedTime = mergedIntervals.reduce((sum, interval) => {
            return sum + ((interval.reconnectedOn as number) - (interval.disconnectedOn as number));
        }, 0);

        return totalDisconnectedTime; // In milliseconds

    } else {
        return 0;
    }
}

/**
 * Merge overlapping intervals from user and host
 * @param intervals 
 * @returns 
 */
const mergeIntervals = async (intervals: IDisconnectionLog[]) => {
    if (!intervals.length) return [];

    // Sort intervals by start time
    intervals.sort((a, b) => (a.disconnectedOn as number) - (b.disconnectedOn as number));

    const merged = [];
    let current = intervals[0];

    for (let i = 1; i < intervals.length; i++) {
        const next = intervals[i];

        if ((current.reconnectedOn as number) >= (next.disconnectedOn as number)) {
            // Overlapping intervals; merge them
            current.reconnectedOn = Math.max((current.reconnectedOn as number), (next.reconnectedOn as number));
        } else {
            // Non-overlapping; push current and move to the next
            merged.push(current);
            current = next;
        }
    }

    merged.push(current);
    return merged;
}


export default {
    updateConnectionLog,
    calculateTotalDisconnectedTime
}