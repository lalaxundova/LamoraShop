const initialState = [];

export const productReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_PRODUCT':
      return action.product;
    case 'CREATE_PRODUCT':
      return [action.product, ...state];
    case 'UPDATE_PRODUCT':
      return state.map((item) =>
        item.id === action.id ? { ...item, ...action.update } : item
      );
    case 'DELETE_PRODUCT':
      return state.filter((p) => p.id !== action.id);
    default:
      return state;
  }
};