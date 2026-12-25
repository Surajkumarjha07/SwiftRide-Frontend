import { useAppDispatch } from './redux/hooks';
import { addRide, setIsInRide, setRideData, setRideId, setRidesMap } from './redux/slices/rides';
import { toast } from 'react-toastify';
import { setShowCancelRideModal, setShowCompleteRideModal, setShowRidesBadge } from './redux/slices/rideOptions';
import { setShowPaymentsModal } from './redux/slices/payments';
import { useSocket } from './contexts/socketContext';
import { setShowChatBadge } from './redux/slices/chat';

export default function SocketHandlers() {
    const dispatch = useAppDispatch();
    let timeoutId: NodeJS.Timeout | undefined = undefined;
    const socket = useSocket();

    const handleAcceptRide = ({ captain, rideData }: { captain: Object, rideData: Object }) => {

        console.log("accept-ride: ", captain, rideData);
        const { pickUpLocation, rideId } = rideData as any;

        dispatch(addRide({ rideId, pickUpLocation }));
        dispatch(setRidesMap({ rideId, rideData }));

    }

    const handleRideConfirmed = ({ rideData }: any) => {
        console.log("ride confirmed: ", rideData);

        toast.success("Ride Confirmed!", {
            type: "success",
            hideProgressBar: true,
            autoClose: 1500,
            position: "top-center"
        });

        dispatch(setShowChatBadge(true));
        dispatch(setIsInRide(true));
        dispatch(setShowCancelRideModal(true));
        if (rideData) {
            dispatch(setRideData(rideData));
            dispatch(setRideId(rideData.rideId));
        }

        if (socket && rideData) {
            socket.emit("initiate-chat", { rideData }, (res: any) => {
                if (res.status === "joined") {
                    console.log("✅ User joined room: ", res.roomId);
                }
            });
        }

        if (timeoutId) clearTimeout(timeoutId);

        timeoutId = setTimeout(() => {
            dispatch(setShowCancelRideModal(false));
        }, 5 * (60 * 1000));
    }

    const handleReInitiateChat = ({ rideData }: any) => {
        if (socket) {
            socket.emit("initiate-chat", { rideData }, (res: any) => {
                if (res.status === "joined") {
                    console.log("✅ Chat Re-Initiated: ", res.roomId);
                }
            })
        }
    }

    const handlePaymentRequest = ({ rideData }: any) => {
        console.log("get payment request: ", rideData);

        dispatch(setRideData(rideData));
        dispatch(setShowPaymentsModal(true));
    }

    const handleRideCancelled = ({ rideData }: any) => {
        toast.error("Ride cancelled by user!", {
            type: "error",
            hideProgressBar: true,
            autoClose: 1500,
            position: "top-center"
        });

        dispatch(setShowCompleteRideModal(false));
        dispatch(setShowRidesBadge(true));
        dispatch(setShowChatBadge(false));
        dispatch(setIsInRide(false));
    }

    const handlePaymentProcessed = ({ fare, payment_id, orderId, order, userId, rideId, captainId }: any) => {
        toast.success("Payment processed!", {
            type: "success",
            hideProgressBar: true,
            autoClose: 1500,
            position: "top-center"
        });

        dispatch(setShowCompleteRideModal(false));
        dispatch(setShowRidesBadge(true));
        dispatch(setShowChatBadge(false));
        dispatch(setIsInRide(false));
    }

    return {
        handleRideConfirmed,
        handleRideCancelled,
        handleAcceptRide,
        handleReInitiateChat,
        handlePaymentRequest,
        handlePaymentProcessed,
    }
}
