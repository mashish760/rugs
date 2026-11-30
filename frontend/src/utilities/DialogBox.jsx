// "use client";
// import React from "react";
// import { Dialog, Slide } from "@mui/material";
// import { useMediaQuery, useTheme } from "@mui/material";
// import SearchProduct from "../SearchProductComp/SearchProduct";
// import CloseIcon from "@mui/icons-material/Close";

// const SearchProductModal = ({ open, handleClose }) => {
//   const theme = useTheme();
//   const isSmallScreen = useMediaQuery(theme.breakpoints.down("md"));

//   const Transition = React.forwardRef(function Transition(props, ref) {
//     return <Slide direction="down" ref={ref} {...props} />;
//   });

//   return (
//     <Dialog
//       open={open}
//       onClose={handleClose}
//       TransitionComponent={Transition}
//       fullWidth
//       maxWidth={false}
//       fullScreen={false}
//       // sx={{
//       //   // This ensures proper positioning of the dialog
//       //   position: 'absolute',
//       //   top: isSmallScreen ? '60px' : '80px',
//       //   left: 0,
//       //   right: 0,
//       //   width:'100vw',
//       //   bottom: 'auto',
//       // }}
//       // PaperProps={{
//       //   sx: {
//       //     position: 'fixed',
//       //     top: isSmallScreen ? '60px' : '80px',
//       //     left: 0,
//       //     right: 0,
//       //     width: '100%',
//       //   width:'100vw',
//       //     height: isSmallScreen ? '25vh' : '20vh',
//       //     margin: 0,
//       //     borderRadius: '0 0 12px 12px',
//       //     boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.2)',
//       //     zIndex: 1300,
//       //     backgroundColor: 'white',
//       //     display: 'flex',
//       //     alignItems: 'center',
//       //     padding: isSmallScreen ? '8px 12px' : '12px 16px',
//       //     overflow: 'visible', // Ensures content isn't clipped during animation
//       //   },
//       // }}
//       // BackdropProps={{
//       //   sx: {
//       //     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//       //     position: 'fixed',
//       //     top: isSmallScreen ? '60px' : '80px',
//       //     left: 0,
//       //     right: 0,
//       //     bottom: 0,
//       //   width:'100vw',
//       //     zIndex: 1299, // Just below the dialog
//       //   },
//       // }}
//       style={{width:"100vw"}}
//       transitionDuration={200} // Smoother transition
//     >
//       <div className="flex items-center justify-between w-full" style={{ minHeight: '100%' }}>
//         {/* Search Product Component */}
//         <div className="flex-1">
//           <SearchProduct screenType="home" handleClose={handleClose} />
//         </div>

//         {/* Close Button */}
//         <button
//           onClick={handleClose}
//           className="p-2 ml-2 focus:outline-none"
//           aria-label="Close search modal"
//           style={{ alignSelf: 'flex-start' }} // Better positioning
//         >
//           <CloseIcon
//             className="text-gray-600 hover:text-gray-800"
//             sx={{ fontSize: isSmallScreen ? 24 : 28 }}
//           />
//         </button>
//       </div>
//     </Dialog>
//   );
// };

// export default SearchProductModal;


import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Slide from '@mui/material/Slide';
// import SearchProduct from "../SearchProductComp/SearchProduct";
// import { get_products_api } from '@/src/apis/apis';
// import { setloading } from '@/src/redux_prog/slices/loaderSlice';
import { useDispatch, useSelector } from 'react-redux';
// import AllProductsCard from '../AllProductsComp/AllProductsCard';
// import MotionComp from '@/src/sharedComponents/motion';
import { useMediaQuery } from '@mui/material';

const Transition = React.forwardRef(function Transition(props, ref) {
    return <Slide direction="up" ref={ref} {...props} />;
});

export default function DialogBox({ open,handleClose, children,label,fullScreen }) {
    const isMdUp = useMediaQuery("(min-width:960px)");
    const isMdUp_500 = useMediaQuery("(min-width:500px)");
    const [products, setproducts] = React.useState([]);
    const dispatch = useDispatch();
    const redux_State = useSelector((state) => state?.user_details?.user_detail);
    
    const get_products = (page_call) => {
        // dispatch(setloading(true));
        // get_products_api({ category_id: 2, platform_id: redux_State?.id, limit: 12 }).then((res) => {
        //   setproducts(res.data.data.products);
        //   dispatch(setloading(false));
        // }).catch((err) => {
        //   console.warn(err);
        //   dispatch(setloading(false));
        // });
    };

    React.useEffect(() => {
        get_products();
    }, []);

    const getCardWidth = () => {

        if (!isMdUp) {
            if (products?.length == 1) {
                return '50%'
            }
            if (!isMdUp_500) {
                return '50%'
            }
            return "50%";
        }
        // return gridColumns === 4 ? "25%" : "16.666%";
        return "16.5%";
    };


    return (
        <React.Fragment>
            <Dialog
                open={open}
                slots={{
                    transition: Transition,
                }}
                fullScreen={fullScreen ||  false}
                keepMounted
                onClose={handleClose}
                aria-describedby="alert-dialog-slide-description"
            >
                <div className='w-full flex items-center justify-between px-[15px] mt-2 mb-4'>
                    {label && <div className='text-[15px] font-bold uppercase tracking-[1px]'>{label}</div>}
                    <div className='text-[30px] cursor-pointer' onClick={handleClose}>&times;</div>
                </div>
                {/* <DialogContent> */}
                <div className="flex justify-between flex-wrap w-full mt-[-20px]" style={{
                    minHeight: fullScreen?'':'100%'
                }}>
                    <div className="flex-1 w-full">
                        {/* <SearchProduct screenType="home" handleClose={handleClose} /> */}
                    </div>
                    <div className='w-full'></div>
                    <div className='w-full flex items-center justify-between px-[7px]'>
                        {/* <div className='text-[18px] uppercase tracking-[1px]'>{"Popular Products"}</div> */}
                    </div>
                    <div className="w-[100%] mt-3 flex flex-row flex-wrap justify-start">
                        {children}
                    </div>
                </div>
                {/* </DialogContent> */}
                {/* <DialogActions>
          <Button onClick={handleClose}>Disagree</Button>
          <Button onClick={handleClose}>Agree</Button>
        </DialogActions> */}
            </Dialog>
        </React.Fragment>
    );
}
