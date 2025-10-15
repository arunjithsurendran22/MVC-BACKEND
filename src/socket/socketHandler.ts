import { Server, Socket } from 'socket.io';
import { IUser } from '../models/user/user-model';
import { hostAppService } from '../services';

// Store active ringing intervals and timeouts for ongoing calls
const activeCallIntervals: Map<string, NodeJS.Timeout> = new Map();
const callTimeouts: Map<string, NodeJS.Timeout> = new Map();

// Function to handle socket events
export const handleSocketEvents = (io: Server, socket: Socket) => {
  console.log(`User connected: ${socket.id}`);

  // User joins their userId room. Either host or user
  socket.on('joinUserRoom', (userId: string) => {
    socket.join(userId);
    console.log(`User ${userId} joined their room`);
  });

  // Listen for "acceptCall" or "rejectCall" to stop ringing
  socket.on('callAction', ({ hostId, action, callerId }: { hostId: string; action: string, callerId: string }) => {
    if (activeCallIntervals.has(hostId)) {
      // Clear ringing interval
      clearInterval(activeCallIntervals.get(hostId)!);
      activeCallIntervals.delete(hostId);

      // Clear call timeout
      if (callTimeouts.has(hostId)) {
        clearTimeout(callTimeouts.get(hostId)!);
        callTimeouts.delete(hostId);
      }

      if(action == 'rejected') {
        hostAppService.changeBusy(hostId, false); // set busy status to false
      }

      console.log(`Call ${action} by Host ${hostId}`);
      io.to([hostId, callerId]).emit('callStatus', {
        code: action == 'accepted' ? 1 : action == 'rejected' ? 2 : 0, // 0 for wild card
        action,
        message: `Call has been ${action}!`,
      });
    }
  });

  // Handle disconnections
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
};

// Function to start emitting "incomingCall" and set a timeout for no response
export const startRinging =  (io: Server, hostId: string, from: string, callType: string, callId: string, userProfile: IUser): void => {
  if (!activeCallIntervals.has(hostId)) {
    //set buy status to true
    hostAppService.changeBusy(hostId, true);
    // Start ringing every 3 seconds
    const intervalId = setInterval(() => {
      io.to(hostId).emit('incomingCall', {
        message: `You have an incoming call from ${userProfile.name}...`,
        from,
        callType,
        callId,
        callerProfile: {
          name: userProfile.name,
          userName: userProfile.userName,
          countryCode: userProfile.countryCode,
          mobileNumber: userProfile.mobileNumber,
          profileImageUrl: userProfile.profileImageUrl,
        },
      });
      console.log(`Ringing to Host ${hostId} from ${from}`);
    }, 3000); // Emit every 3 seconds

    activeCallIntervals.set(hostId, intervalId);

    // Set timeout for no response (30 seconds)
    const timeoutId = setTimeout(async () => {
      if (activeCallIntervals.has(hostId)) {
        // Stop ringing if host did not respond
        clearInterval(activeCallIntervals.get(hostId)!);
        activeCallIntervals.delete(hostId);
        callTimeouts.delete(hostId);

        // Update host status to offline
        let isOnline = await hostAppService.toOffline(hostId); // Pass false for offline
        hostAppService.changeBusy(hostId, false); // set busy status to false
        console.log(`Call timeout: Host ${hostId} did not respond.`);

        io.to([hostId, from]).emit('callStatus', {
          code: 3,
          action: 'idle',
          message: 'Call ended: Not answering.',
        });

        io.to([hostId, from]).emit('hostStatus', {
          isOnline
        });
      }
    }, 30000); // 30 seconds timeout

    callTimeouts.set(hostId, timeoutId);
  }
};
