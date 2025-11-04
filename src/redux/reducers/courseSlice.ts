/* eslint-disable */
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface Course {
  id: number;
  course_name: string;
  course_desc: string;
  course_completion_percentage: number;
  master_course_id: number;
}

export interface CourseState {
  selectedCourse: Course | null;
}

const initialState: CourseState = {
  selectedCourse: null,
};

const courseSlice = createSlice({
  name: "course",
  initialState,
  reducers: {
    setSelectedCourse: (state, action: PayloadAction<Course>) => {
      state.selectedCourse = action.payload;
    },
    clearCourse: (state) => {
      state.selectedCourse = null;
    },
  },
});

export const { setSelectedCourse, clearCourse } = courseSlice.actions;
export default courseSlice.reducer;
