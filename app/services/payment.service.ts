import axios from "axios";

async function paymentDone(rideData: any, data: any, payment_id: string, razorpay_signature: string, order: string, cookie: string) {
    try {
        const send = () => axios.post("http://localhost:4000/payment/orders/verify",
            {
                fare: rideData.fare,
                payment_id,
                razorpay_signature,
                orderId: data.razorpayOrder.id,
                order,
                rideId: rideData.rideId,
                captainId: rideData.captainId
            },
            {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${cookie}`
                },
                withCredentials: true,
                validateStatus: status => true
            }
        );

        let res = await send();

        // 503 means the payment could not be settled yet and is safe to send again
        for (let attempt = 1; attempt < 3 && res.status === 503; attempt++) {
            await new Promise(resolve => setTimeout(resolve, 2000));
            res = await send();
        }

        return res;

    } catch (error) {
        throw new Error((error as Error).message);
    }
};

export default paymentDone;