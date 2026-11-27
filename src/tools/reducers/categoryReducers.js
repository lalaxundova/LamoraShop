const initialState = [];

export const categoryReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_CATEGORY':
      return action.category;
    case 'CREATE_CATEGORY':
      return [action.category, ...state];
    case 'UPDATE_CATEGORY':
      return state.map((item) =>
        item.id === action.id ? { ...item, ...action.update } : item
      );
    case 'DELETE_CATEGORY':
      return state.filter((c) => c.id !== action.id);
    default:
      return state;
  }
};