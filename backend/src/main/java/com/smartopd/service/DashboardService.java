package com.smartopd.service;

import com.smartopd.dto.DashboardDto;
import com.smartopd.dto.QueueItemDto;

import java.util.List;

public interface DashboardService {
    DashboardDto getStats();
    List<QueueItemDto> getDoctorQueue(Long doctorId);
    List<QueueItemDto> getNowServing();
}
