import React from 'react'
import { useState } from "react";
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import Menu from '@mui/material/Menu';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Switch from '@mui/material/Switch';

export default function CustomerDetailsEdit(userDetails) {
  // Dropdown menu state
  const [anchorEl, setAnchorEl] = useState(null);
  const [editContactOpen, setEditContactOpen] = useState(false);
  const [manageAddressesOpen, setManageAddressesOpen] = useState(false);
  const [marketingSettingsOpen, setMarketingSettingsOpen] = useState(false);
  const open = Boolean(anchorEl);

  // Sample customer data
  const [customerData, setCustomerData] = useState({
    firstName: userDetails?.first_name,
    lastName:userDetails?.last_name,
    email: userDetails?.email,
    phone: userDetails?.mobile_number,
    addresses: [
      {
        id: 1,
        type: 'Home',
        street: '123 Main St',
        city: 'New York',
        state: 'NY',
        zip: '10001',
        country: 'USA',
        isDefault: true
      },
      {
        id: 2,
        type: 'Work',
        street: '456 Business Ave',
        city: 'New York',
        state: 'NY',
        zip: '10002',
        country: 'USA',
        isDefault: false
      }
    ],
    marketing: {
      emailSubscription: true,
      smsSubscription: false,
      promotions: true
    },

  });

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCustomerData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddressChange = (index, e) => {
    const { name, value } = e.target;
    const updatedAddresses = [...customerData.addresses];
    updatedAddresses[index] = {
      ...updatedAddresses[index],
      [name]: value
    };
    setCustomerData(prev => ({
      ...prev,
      addresses: updatedAddresses
    }));
  };

  const handleMarketingChange = (e) => {
    const { name, checked } = e.target;
    setCustomerData(prev => ({
      ...prev,
      marketing: {
        ...prev.marketing,
        [name]: checked
      }
    }));
  };

  const handleTaxChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCustomerData(prev => ({
      ...prev,
      tax: {
        ...prev.tax,
        [name]: type === 'checkbox' ? checked : value
      }
    }));
  };

  const handleSetDefaultAddress = (id) => {
    const updatedAddresses = customerData.addresses.map(address => ({
      ...address,
      isDefault: address.id === id
    }));
    setCustomerData(prev => ({
      ...prev,
      addresses: updatedAddresses
    }));
  };

  const handleSaveChanges = (type) => {
    // Here you would typically save the changes to your backend
    console.log(`Saved ${type} changes:`, customerData);
    switch(type) {
      case 'contact':
        setEditContactOpen(false);
        break;
      case 'addresses':
        setManageAddressesOpen(false);
        break;
      case 'marketing':
        setMarketingSettingsOpen(false);
        break;
     
    }
  };

  return (
    <div>
      <div className="flex justify-between">
        <div className="customer">
          <h1 className="block mb-0 text-grey600 text-[14px] font-semibold">Customer</h1>
        </div>
        <div className="button">
          <button
            className="hover:bg-gray-200 p-1 rounded-xs"
            onClick={handleClick}
          >
            <MoreHorizIcon sx={{ color: "gray", fontSize: "22px" }} />
          </button>

          {/* Dropdown Menu */}
          <Menu
            anchorEl={anchorEl}
            open={open}
            onClose={handleClose}
            PaperProps={{
              elevation: 0,
              sx: {
                overflow: 'visible',
                filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                mt: 1.5,
                '& .MuiAvatar-root': {
                  width: 32,
                  height: 32,
                  ml: -0.5,
                  mr: 1,
                },
                '&:before': {
                  content: '""',
                  display: 'block',
                  position: 'absolute',
                  top: 0,
                  right: 14,
                  width: 10,
                  height: 10,
                  bgcolor: 'background.paper',
                  transform: 'translateY(-50%) rotate(45deg)',
                  zIndex: 0,
                },
              },
            }}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <MenuItem onClick={() => setEditContactOpen(true)}>
              <ListItemText>Edit contact information</ListItemText>
            </MenuItem>
            <MenuItem onClick={() => setManageAddressesOpen(true)}>
              <ListItemText>Manage addresses</ListItemText>
            </MenuItem>
            <MenuItem onClick={() => setMarketingSettingsOpen(true)}>
              <ListItemText>Edit marketing settings</ListItemText>
            </MenuItem>
           
          </Menu>
        </div>
      </div>

      {/* Edit Contact Dialog */}
      <Dialog open={editContactOpen} onClose={() => setEditContactOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Contact Information</DialogTitle>
        <DialogContent>
          <div className="grid gap-4 mt-2">
         
            <div className="grid  grid-cols-2 gap-4">
              <TextField
                label="First Name"
                name="firstName"
                value={customerData.firstName}
                onChange={handleInputChange}
                fullWidth
                margin="normal"
              />
              <TextField
                label="Last Name"
                name="lastName"
                value={customerData.lastName}
                onChange={handleInputChange}
                fullWidth
                margin="normal"
              />
            </div>
            <TextField
              label="Email"
              name="email"
              type="email"
              value={customerData.email}
              onChange={handleInputChange}
              fullWidth
              margin="normal"
            />
            <TextField
              label="Phone"
              name="phone"
              value={customerData.phone}
              onChange={handleInputChange}
              fullWidth
              margin="normal"
            />
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditContactOpen(false)} className='other-buttons flex flex-row items-center text-base bg-textSec pl-3 pr-2 py-[6px] rounded-[3px] hover:bg-grey600 cursor-pointer'>Cancel</Button>
          <Button onClick={() => handleSaveChanges('contact')} variant="contained" className='other-buttons flex flex-row items-center text-base bg-textSec pl-3 pr-2 py-[6px] rounded-[3px] hover:bg-grey600 cursor-pointer'>
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Manage Addresses Dialog */}
      <Dialog open={manageAddressesOpen} onClose={() => setManageAddressesOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Manage Addresses</DialogTitle>
        <DialogContent>
          <div className="grid gap-6 mt-2">
            {customerData.addresses.map((address, index) => (
              <div key={address.id} className="border p-4 rounded-lg">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-medium">{address.type} Address</h3>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={address.isDefault}
                        onChange={() => handleSetDefaultAddress(address.id)}
                        name="isDefault"
                      />
                    }
                    label="Default"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <TextField
                    label="Street"
                    name="street"
                    value={address.street}
                    onChange={(e) => handleAddressChange(index, e)}
                    fullWidth
                    margin="normal"
                  />
                  <TextField
                    label="City"
                    name="city"
                    value={address.city}
                    onChange={(e) => handleAddressChange(index, e)}
                    fullWidth
                    margin="normal"
                  />
                  <TextField
                    label="State"
                    name="state"
                    value={address.state}
                    onChange={(e) => handleAddressChange(index, e)}
                    fullWidth
                    margin="normal"
                  />
                  <TextField
                    label="ZIP Code"
                    name="zip"
                    value={address.zip}
                    onChange={(e) => handleAddressChange(index, e)}
                    fullWidth
                    margin="normal"
                  />
                  <TextField
                    label="Country"
                    name="country"
                    value={address.country}
                    onChange={(e) => handleAddressChange(index, e)}
                    fullWidth
                    margin="normal"
                  />
                </div>
              </div>
            ))}

          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setManageAddressesOpen(false)}>Cancel</Button>
          <Button onClick={() => handleSaveChanges('addresses')} variant="contained" color="primary">
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Marketing Settings Dialog */}
      <Dialog open={marketingSettingsOpen} onClose={() => setMarketingSettingsOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Marketing Settings</DialogTitle>
        <DialogContent>
          <div className="grid gap-4 mt-2">
            <FormControlLabel
              control={
                <Switch
                  checked={customerData.marketing.emailSubscription}
                  onChange={handleMarketingChange}
                  name="emailSubscription"
                  color="primary"
                />
              }
              label="Customer agreed to receive marketing emails."
            />
            <FormControlLabel
              control={
                <Switch
                  unchecked={customerData.marketing.smsSubscription}
                  onChange={handleMarketingChange}
                  name="smsSubscription"
                  color="primary"
                />
              }
              label="Customer agreed to receive SMS marketing text messages"
            />
          <p className='text-grey400 text-[12px] '>             You should ask your customers for permission before you subscribe them to your marketing emails or SMS.
          </p>
          
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMarketingSettingsOpen(false)}>Cancel</Button>
          <Button onClick={() => handleSaveChanges('marketing')} variant="contained" color="primary">
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Tax Settings Dialog */}
    
    </div>
  )
}