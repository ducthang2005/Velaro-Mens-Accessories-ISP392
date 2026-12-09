package com.velaro.velaro_backend.notification.service;

import com.velaro.velaro_backend.notification.dto.CampaignResponseDTO;
import com.velaro.velaro_backend.notification.dto.CreateCampaignRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface NotificationCampaignService {

    CampaignResponseDTO createCampaign(CreateCampaignRequest request, int creatorAccountId);

    Page<CampaignResponseDTO> getCampaigns(Pageable pageable);

    CampaignResponseDTO cancelCampaign(int campaignId);
}
