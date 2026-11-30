import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import {
  Button,
  TextField,
  IconButton,
  Box,
  Autocomplete,
  Collapse,
  Typography
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Edit as EditIcon,
  Check as CheckIcon,
  AddCircleOutline as AddCircleOutlineIcon,
  DragIndicator as DragIndicatorIcon,
  KeyboardArrowDown as ArrowDownIcon,
  KeyboardArrowUp as ArrowUpIcon,
  Close as CloseIcon
} from '@mui/icons-material';

const collectionOptions = [
  'Ipad Cases ',
  'Bags Collection',
  'New Arrivals',
  'Featured Products',
  'Sale Items',
  'Home page',
  'Online store',
  'Orders',
  'Search',
  'Collections',
  'Products',
  'Pages',
  'Blogs'
];

export default function AddMenu() {
  const [menus, setMenus] = useState([]);
  const [showInputs, setShowInputs] = useState(false);
  const [currentMenu, setCurrentMenu] = useState({
    label: '',
    link: '',
    isSubmenu: false,
    parentId: null
  });
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({
    label: '',
    link: ''
  });

  const handleAddClick = (isSubmenu = false) => {
    setCurrentMenu(prev => ({ ...prev, isSubmenu }));
    setShowInputs(true);
  };

  const handleSave = () => {
    if (currentMenu.label.trim() && currentMenu.link.trim()) {
      const newMenu = {
        ...currentMenu,
        id: `item-${Date.now()}`,
        submenus: []
      };

      if (currentMenu.isSubmenu && currentMenu.parentId) {
        setMenus(menus.map(menu => {
          if (menu.id === currentMenu.parentId) {
            return {
              ...menu,
              submenus: [...menu.submenus, newMenu]
            };
          }
          return menu;
        }));
      } else {
        setMenus([...menus, newMenu]);
      }

      setCurrentMenu({ label: '', link: '', isSubmenu: false, parentId: null });
      setShowInputs(false);
    }
  };

  const handleDelete = (id, isSubmenu = false, parentId = null) => {
    if (isSubmenu && parentId) {
      setMenus(menus.map(menu => {
        if (menu.id === parentId) {
          return {
            ...menu,
            submenus: menu.submenus.filter(sub => sub.id !== id)
          };
        }
        return menu;
      }));
    } else {
      setMenus(menus.filter(menu => menu.id !== id));
    }
    if (editingId === id) {
      setEditingId(null);
    }
  };

  const handleLabelChange = (e) => {
    setCurrentMenu(prev => ({ ...prev, label: e.target.value }));
  };

  const handleLinkChange = (e) => {
    setCurrentMenu(prev => ({ ...prev, link: e.target.value }));
  };

  const handleLinkSelect = (value) => {
    setCurrentMenu(prev => ({
      ...prev,
      link: value || '',
      isCustomLink: !value
    }));
  };

  const toggleSubmenu = (menuId) => {
    setMenus(menus.map(menu => {
      if (menu.id === menuId) {
        return { ...menu, expanded: !menu.expanded };
      }
      return menu;
    }));
  };

  const startEditing = (item, isSubmenu = false) => {
    setEditingId(item.id);
    setEditValues({
      label: item.label,
      link: item.link
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
  };

  const handleEditChange = (e) => {
    setEditValues(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleEditLinkSelect = (value) => {
    setEditValues(prev => ({
      ...prev,
      link: value || ''
    }));
  };

  const saveEdit = (id, isSubmenu = false, parentId = null) => {
    if (!editValues.label.trim() || !editValues.link.trim()) return;

    if (isSubmenu && parentId) {
      setMenus(menus.map(menu => {
        if (menu.id === parentId) {
          return {
            ...menu,
            submenus: menu.submenus.map(sub => {
              if (sub.id === id) {
                return { ...sub, ...editValues };
              }
              return sub;
            })
          };
        }
        return menu;
      }));
    } else {
      setMenus(menus.map(menu => {
        if (menu.id === id) {
          return { ...menu, ...editValues };
        }
        return menu;
      }));
    }
    setEditingId(null);
  };

  const onDragEnd = (result) => {
    const { source, destination } = result;

    if (!destination) return;

    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    // Moving within main menu
    if (source.droppableId === 'menus' && destination.droppableId === 'menus') {
      const items = [...menus];
      const [movedItem] = items.splice(source.index, 1);
      items.splice(destination.index, 0, movedItem);
      setMenus(items);
    }
    // Moving to create submenu (right indent)
    else if (destination.droppableId.startsWith('submenu-')) {
      const parentId = destination.droppableId.split('-')[1];
      const parentIndex = menus.findIndex(menu => menu.id === parentId);

      if (parentIndex >= 0) {
        const newMenus = [...menus];
        const [movedItem] = newMenus.splice(source.index, 1);

        newMenus[parentIndex].submenus.splice(
          destination.index,
          0,
          { ...movedItem, isSubmenu: true, parentId }
        );

        setMenus(newMenus);
      }
    }
    // Moving submenu back to main menu (left unindent)
    else if (source.droppableId.startsWith('submenu-')) {
      const parentId = source.droppableId.split('-')[1];
      const parentIndex = menus.findIndex(menu => menu.id === parentId);

      if (parentIndex >= 0) {
        const newMenus = [...menus];
        const parentMenu = newMenus[parentIndex];
        const [movedItem] = parentMenu.submenus.splice(source.index, 1);

        newMenus.splice(
          destination.index,
          0,
          { ...movedItem, isSubmenu: false, parentId: null }
        );

        setMenus(newMenus);
      }
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <Button
          variant="outlined"
          startIcon={<AddCircleOutlineIcon />}
          onClick={() => handleAddClick(false)}
        >
          Add Menu
        </Button>
        <Button
          variant="outlined"
          startIcon={<AddCircleOutlineIcon />}
          onClick={() => handleAddClick(true)}
          disabled={menus.length === 0}
        >
          Add Submenu
        </Button>
      </Box>

      {showInputs && (
        <Box sx={{
          border: '1px solid #e0e0e0',
          borderRadius: 2,
          p: 2,
          mb: 2
        }}>
          {currentMenu.isSubmenu && (
            <Autocomplete
              options={menus}
              getOptionLabel={(option) => option.label}
              onChange={(_, value) => setCurrentMenu(prev => ({
                ...prev,
                parentId: value?.id || null
              }))}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select Parent Menu"
                  size="small"
                  sx={{ mb: 2 }}
                />
              )}
            />
          )}

          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              label="Label"
              value={currentMenu.label}
              onChange={handleLabelChange}
              fullWidth
              size="small"
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <Autocomplete
              freeSolo
              options={collectionOptions}
              value={currentMenu.link}
              onChange={(_, value) => handleLinkSelect(value)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select Collection or enter link"
                  onChange={handleLinkChange}
                  value={currentMenu.link}
                  fullWidth
                  size="small"
                />
              )}
            />
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <IconButton
              color="error"
              onClick={() => setShowInputs(false)}
            >
              <DeleteIcon sx={{ fontSize: "18px" }} />
            </IconButton>
            <IconButton
              color="success"
              onClick={handleSave}
              disabled={!currentMenu.label || !currentMenu.link ||
                (currentMenu.isSubmenu && !currentMenu.parentId)}
            >
              <CheckIcon sx={{ fontSize: "20px" }} />
            </IconButton>
          </Box>
        </Box>
      )}

      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="menus">
          {(provided) => (
            <Box
              {...provided.droppableProps}
              ref={provided.innerRef}
              sx={{ width: '100%' }}
            >
              {menus.map((menu, index) => (
                <React.Fragment key={menu.id}>
                  <Draggable
                    draggableId={menu.id}
                    index={index}
                  >
                    {(provided) => (
                      <Box
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        sx={{
                          border: '1px solid #e0e0e0',
                          borderRadius: 2,
                          mb: 1,
                          backgroundColor: 'white'
                        }}
                      >
                        <Box sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 2,
                          p: 2
                        }}>
                          <Box {...provided.dragHandleProps}>
                            <DragIndicatorIcon sx={{
                              color: 'action.active',
                              cursor: 'move',
                              fontSize : "18px",
                              '&:hover': { color: 'primary.main' }
                            }} />
                          </Box>

                          {editingId === menu.id ? (
                            <>
                              <Box sx={{ flexGrow: 1, display: 'flex', gap: 2 }}>
                                <TextField
                                  name="label"
                                  label="Label"
                                  value={editValues.label}
                                  onChange={handleEditChange}
                                  variant="outlined"
                                  size="small"
                                  fullWidth
                                />
                                <Autocomplete
                                  freeSolo
                                  options={collectionOptions}
                                  value={editValues.link}
                                  onChange={(_, value) => handleEditLinkSelect(value)}
                                  renderInput={(params) => (
                                    <TextField
                                      {...params}
                                      name="link"
                                      label="Link"
                                      onChange={handleEditChange}
                                      value={editValues.link}
                                      variant="outlined"
                                      size="small"
                                      fullWidth
                                    />
                                  )}
                                />
                              </Box>

                              <IconButton
                                color="error"
                                onClick={cancelEditing}
                              >
                                <CloseIcon sx={{ fontSize: "18px" }} />
                              </IconButton>
                              <IconButton
                                color="success"
                                onClick={() => saveEdit(menu.id)}
                              >
                                <CheckIcon sx={{ fontSize: "20px" }} />
                              </IconButton>
                            </>
                          ) : (
                            <>
                              <Box sx={{ flexGrow: 1, display: 'flex', gap: 2 }}>
                                <TextField
                                  label="Label"
                                  value={menu.label}
                                  variant="outlined"
                                  size="small"
                                  fullWidth
                                  InputProps={{ readOnly: true }}
                                />
                                <TextField
                                  label="Link"
                                  value={menu.link}
                                  variant="outlined"
                                  size="small"
                                  fullWidth
                                  InputProps={{ readOnly: true }}
                                />
                              </Box>

                              {menu.submenus?.length > 0 && (
                                <IconButton onClick={() => toggleSubmenu(menu.id)}>
                                  {menu.expanded ? <ArrowUpIcon /> : <ArrowDownIcon />}
                                </IconButton>
                              )}

                              <IconButton
                                color="error"
                                onClick={() => handleDelete(menu.id)}
                              >
                                <DeleteIcon sx={{ fontSize: "18px" }} />
                              </IconButton>
                              <IconButton
                                color="primary"
                                onClick={() => startEditing(menu)}
                              >
                                <EditIcon sx={{ fontSize: "18px" }} />
                              </IconButton>
                            </>
                          )}
                        </Box>
                      </Box>
                    )}
                  </Draggable>

                  {menu.submenus?.length > 0 && (
                    <Collapse in={menu.expanded !== false}>
                      <Box sx={{ pl: 4 }}>
                        <Droppable droppableId={`submenu-${menu.id}`}>
                          {(provided) => (
                            <Box
                              {...provided.droppableProps}
                              ref={provided.innerRef}
                            >
                              {menu.submenus.map((submenu, subIndex) => (
                                <Draggable
                                  key={submenu.id}
                                  draggableId={submenu.id}
                                  index={subIndex}
                                >
                                  {(provided) => (
                                    <Box
                                      ref={provided.innerRef}
                                      {...provided.draggableProps}
                                      sx={{
                                        border: '1px solid #e0e0e0',
                                        borderRadius: 2,
                                        mb: 1,
                                        p: 2,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 2,
                                        backgroundColor: '#f5f5f5'
                                      }}
                                    >
                                      <Box {...provided.dragHandleProps}>
                                        <DragIndicatorIcon sx={{
                                          color: 'action.active',
                                          fontSize : "18px",
                                          cursor: 'move',
                                          '&:hover': { color: 'primary.main' }
                                        }} />
                                      </Box>

                                      {editingId === submenu.id ? (
                                        <>
                                          <Box sx={{ flexGrow: 1, display: 'flex', gap: 2 }}>
                                            <TextField
                                              name="label"
                                              label="Label"
                                              value={editValues.label}
                                              onChange={handleEditChange}
                                              variant="outlined"
                                              size="small"
                                              fullWidth
                                            />
                                            <Autocomplete
                                              freeSolo
                                              options={collectionOptions}
                                              value={editValues.link}
                                              onChange={(_, value) => handleEditLinkSelect(value)}
                                              renderInput={(params) => (
                                                <TextField
                                                  {...params}
                                                  name="link"
                                                  label="Link"
                                                  onChange={handleEditChange}
                                                  value={editValues.link}
                                                  variant="outlined"
                                                  size="small"
                                                  fullWidth
                                                />
                                              )}
                                            />
                                          </Box>

                                          <IconButton
                                            color="error"
                                            onClick={cancelEditing}
                                          >
                                            <CloseIcon sx={{ fontSize: "18px" }} />
                                          </IconButton>
                                          <IconButton
                                            color="success"
                                            onClick={() => saveEdit(submenu.id, true, menu.id)}
                                          >
                                            <CheckIcon sx={{ fontSize: "20px" }} />
                                          </IconButton>
                                        </>
                                      ) : (
                                        <>
                                          <Box sx={{ flexGrow: 1, display: 'flex', gap: 2 }}>
                                            <TextField
                                              label="Label"
                                              value={submenu.label}
                                              variant="outlined"
                                              size="small"
                                              fullWidth
                                              InputProps={{ readOnly: true }}
                                              sx={{
                                                '& .MuiOutlinedInput-root': {
                                                  backgroundColor: '#f0f0f0'
                                                }
                                              }}
                                            />
                                            <TextField
                                              label="Link"
                                              value={submenu.link}
                                              variant="outlined"
                                              size="small"
                                              fullWidth
                                              InputProps={{ readOnly: true }}
                                              sx={{
                                                '& .MuiOutlinedInput-root': {
                                                  backgroundColor: '#f0f0f0'
                                                }
                                              }}
                                            />
                                          </Box>

                                          <IconButton
                                            color="error"
                                            onClick={() => handleDelete(submenu.id, true, menu.id)}
                                          >
                                            <DeleteIcon sx={{ fontSize: "18px" }} />
                                          </IconButton>
                                          <IconButton
                                            color="primary"
                                            onClick={() => startEditing(submenu, true)}
                                          >
                                            <EditIcon sx={{ fontSize: "18px" }} />
                                          </IconButton>
                                        </>
                                      )}
                                    </Box>
                                  )}
                                </Draggable>
                              ))}
                              {provided.placeholder}
                            </Box>
                          )}
                        </Droppable>
                      </Box>
                    </Collapse>
                  )}
                </React.Fragment>
              ))}
              {provided.placeholder}
            </Box>
          )}
        </Droppable>
      </DragDropContext>
    </Box>
  );
}