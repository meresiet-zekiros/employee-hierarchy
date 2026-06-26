import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { Position, PositionFormData } from '../types';

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/positions';

// 1. Add the new boolean flags to the interface
interface PositionState {
  tree: Position[];
  loading: boolean;
  error: string | null;
  creating: boolean;
  updating: boolean;
  deleting: boolean;
}

// 2. Add them to the initial state
const initialState: PositionState = {
  tree: [],
  loading: false,
  error: null,
  creating: false,
  updating: false,
  deleting: false,
};

export const fetchPositionTree = createAsyncThunk('positions/fetchTree', async () => {
  const response = await axios.get<Position[]>(`${API_URL}/tree`);
  return response.data;
});

export const createPosition = createAsyncThunk('positions/create', async (data: PositionFormData) => {
  const response = await axios.post<Position>(API_URL, data);
  return response.data;
});

export const updatePosition = createAsyncThunk(
  'positions/update',
  async ({ id, data }: { id: string; data: PositionFormData }) => {
    const response = await axios.put<Position>(`${API_URL}/${id}`, data);
    return response.data;
  }
);

export const deletePosition = createAsyncThunk('positions/delete', async (id: string) => {
  await axios.delete(`${API_URL}/${id}`);
  return id;
});

const positionSlice = createSlice({
  name: 'positions',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // --- FETCH TREE ---
      .addCase(fetchPositionTree.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPositionTree.fulfilled, (state, action) => {
        state.loading = false;
        state.tree = action.payload;
      })
      .addCase(fetchPositionTree.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch tracking details';
      })
      
      // --- CREATE POSITION ---
      .addCase(createPosition.pending, (state) => {
        state.creating = true;
      })
      .addCase(createPosition.fulfilled, (state) => {
        state.creating = false;
      })
      .addCase(createPosition.rejected, (state) => {
        state.creating = false;
      })

      // --- UPDATE POSITION ---
      .addCase(updatePosition.pending, (state) => {
        state.updating = true;
      })
      .addCase(updatePosition.fulfilled, (state) => {
        state.updating = false;
      })
      .addCase(updatePosition.rejected, (state) => {
        state.updating = false;
      })

      // --- DELETE POSITION ---
      .addCase(deletePosition.pending, (state) => {
        state.deleting = true;
      })
      .addCase(deletePosition.fulfilled, (state) => {
        state.deleting = false;
      })
      .addCase(deletePosition.rejected, (state) => {
        state.deleting = false;
      });
  },
});

export default positionSlice.reducer;