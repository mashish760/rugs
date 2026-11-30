import * as React from 'react';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MoreVertIcon from '@mui/icons-material/MoreVert';



export default function OrderOptions({ options }) {
    const [anchorEl, setAnchorEl] = React.useState(null);
    const open = Boolean(anchorEl);
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
        setAnchorEl(null);
    };

    return (
        <div>
            <IconButton
                aria-label="more"
                id="long-button"
                aria-controls={open ? 'long-menu' : undefined}
                aria-expanded={open ? 'true' : undefined}
                aria-haspopup="true"
                onClick={handleClick}
            >
                <MoreVertIcon />
            </IconButton>
            <Menu
                id="long-menu"
                MenuListProps={{
                    'aria-labelledby': 'long-button',
                }}
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                style={{
                    scrollbarWidth: 0
                }}
            // slotProps={{
            //     paper: {
            //         style: {
            //             maxHeight: ITEM_HEIGHT * 4.5,
            //             width: '20ch',
            //         },
            //     },
            // }}
            >
                {
                    (options.length > 0) &&
                    options.map((option) => (
                        <MenuItem style={{fontSize:"12px"}} key={option.label} selected={option === 'Pyxis'} onClick={() => {
                            handleClose();
                            if (option.func) {
                                option.func()
                            }
                        }}>
                            {option?.label}
                        </MenuItem>
                    ))}
            </Menu>
        </div>
    );
}
