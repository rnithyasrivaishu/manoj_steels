import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    totalQuantity: 0,
    totalAmount: 0,
    gstAmount: 0,
    grandTotal: 0
  },
  reducers: {
    addToCart(state, action) {
      const newItem = action.payload;
      const cartItemId = newItem.size ? `${newItem.id}-${newItem.size}` : newItem.id;
      const existingItem = state.items.find(item => item.cartItemId === cartItemId);
      const qtyToAdd = newItem.quantity || 1;
      
      if (!existingItem) {
        state.items.push({
          cartItemId: cartItemId,
          id: newItem.id,
          name: newItem.name,
          price: newItem.price,
          quantity: qtyToAdd,
          totalPrice: newItem.price * qtyToAdd,
          image: newItem.image,
          brand: newItem.brand,
          size: newItem.size
        });
      } else {
        existingItem.quantity += qtyToAdd;
        existingItem.totalPrice += newItem.price * qtyToAdd;
      }
      
      state.totalQuantity += qtyToAdd;
      state.totalAmount = state.items.reduce((total, item) => total + item.totalPrice, 0);
      state.gstAmount = state.totalAmount * 0.18;
      state.grandTotal = state.totalAmount + state.gstAmount;
    },
    removeFromCart(state, action) {
      const cartItemId = action.payload;
      const existingItem = state.items.find(item => item.cartItemId === cartItemId);
      
      if (existingItem) {
        state.totalQuantity -= existingItem.quantity;
        state.items = state.items.filter(item => item.cartItemId !== cartItemId);
        state.totalAmount = state.items.reduce((total, item) => total + item.totalPrice, 0);
        state.gstAmount = state.totalAmount * 0.18;
        state.grandTotal = state.totalAmount + state.gstAmount;
      }
    },
    updateQuantity(state, action) {
      const { cartItemId, quantity } = action.payload;
      const existingItem = state.items.find(item => item.cartItemId === cartItemId);
      
      if (existingItem && quantity > 0) {
        const diff = quantity - existingItem.quantity;
        existingItem.quantity = quantity;
        existingItem.totalPrice = existingItem.price * quantity;
        state.totalQuantity += diff;
        state.totalAmount = state.items.reduce((total, item) => total + item.totalPrice, 0);
        state.gstAmount = state.totalAmount * 0.18;
        state.grandTotal = state.totalAmount + state.gstAmount;
      }
    },
    clearCart(state) {
      state.items = [];
      state.totalQuantity = 0;
      state.totalAmount = 0;
      state.gstAmount = 0;
      state.grandTotal = 0;
    }
  }
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
