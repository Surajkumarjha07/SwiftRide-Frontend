import React, { useRef, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { setShowFare } from '../redux/slices/showFare';
import { toast } from 'react-toastify';
import confirmRide from '../services/confirmRide.service';
import captainNotAssigned from '../services/captainNotAssigned.service';
import unConfirmedRide from '../services/unConfirmedRide.service';

export default function FaresModal({ fares }: any) {
  const dispatch = useAppDispatch();
  const cookie = useAppSelector(state => state.Cookie.cookie);
  // the ref blocks a second click at once, the state disables the buttons
  const confirmingRef = useRef(false);
  const [confirming, setConfirming] = useState(false);

  const handleUnConfirmedRide = async (e: React.MouseEvent) => {
    e.preventDefault();

    const response = await unConfirmedRide(cookie);

    if (response.status === 200) {
      dispatch(setShowFare(false));
    }

  }

  const handleConfirmRide = async (e: React.MouseEvent, vehicle: string, price: number) => {
    e.preventDefault();
    console.log(vehicle + " " + price);

    if (confirmingRef.current) return;
    confirmingRef.current = true;
    setConfirming(true);

    try {
      const response = await confirmRide(vehicle, price, cookie);

      if (response.status === 200) {
        console.log("working");
        dispatch(setShowFare(false));

        if (response.data.captainsFound === 0) {
          toast.error("Sorry! No captain available at the moment", {
            type: "error",
            hideProgressBar: true,
            autoClose: 1500,
            position: "top-center"
          });
          return;
        }

        setTimeout(async () => {
          console.log("inside timeout");

          const response = await captainNotAssigned(cookie);

          console.log("response: ", response);

          if (response.status === 204) {
            toast.error("No captain assigned! Try again", {
              type: "error",
              hideProgressBar: true,
              autoClose: 1500,
              position: "top-center"
            });
          }

        }, 30 * 1000);

      } else {
        toast.error(response.data?.message ?? "Try again in some time!", {
          type: "error",
          hideProgressBar: true,
          autoClose: 1500,
          position: "top-center"
        });
      }

    } catch (error) {
      toast.error("Try again in some time!", {
        type: "error",
        hideProgressBar: true,
        autoClose: 1500,
        position: "top-center"
      });
    } finally {
      confirmingRef.current = false;
      setConfirming(false);
    }

  }

  return (
    <>
      <div className='bg-white rounded-2xl w-96 text-gray-900 h-fit z-50 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'>

        <div className='border-b'>
          <h1 className='font-semibold text-gray-900 text-xl text-center my-4'>
            Choose Ride
          </h1>
        </div>

        {
          fares.length > 0 &&
          fares.map(({ vehicle, price }: { vehicle: string, price: number }, index: any) => (
            <div key={index} className='flex justify-between items-center px-8 py-3'>
              <div>
                <p className='font-medium text-lg'> {vehicle.charAt(0).toUpperCase() + vehicle.slice(1)} </p>
                <p className='font-medium text-sm text-gray-700'> <span> ₹ </span> {price} </p>
              </div>
              <button className='text-white font-normal bg-gray-900 px-4 py-2 rounded-md cursor-pointer disabled:bg-gray-500 disabled:cursor-not-allowed' disabled={confirming} onClick={e => handleConfirmRide(e, vehicle, price)}>
                Confirm
              </button>
            </div>
          ))
        }


        <div className='px-8 border-t'>
          <button className='text-white w-full font-normal bg-red-500 px-4 py-2 block mx-auto rounded-md my-4 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed' disabled={confirming} onClick={handleUnConfirmedRide}>
            Cancel
          </button>
        </div>

      </div>
    </>
  )
}
