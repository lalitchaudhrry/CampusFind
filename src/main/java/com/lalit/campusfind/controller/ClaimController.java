package com.lalit.campusfind.controller;

import com.lalit.campusfind.dto.ClaimRequest;
import com.lalit.campusfind.dto.ClaimResponse;
import com.lalit.campusfind.service.ClaimService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ClaimController {

    private final ClaimService claimService;

    @PostMapping("/found/{id}/claims")
    @ResponseStatus(HttpStatus.CREATED)
    public ClaimResponse create(@PathVariable Long id, @Valid @RequestBody ClaimRequest request, Principal user) {
        return claimService.create(id, request, user.getName());
    }

    @GetMapping("/claims/received")
    public List<ClaimResponse> received(Principal user) {
        return claimService.getReceived(user.getName());
    }

    @GetMapping("/claims/made")
    public List<ClaimResponse> made(Principal user) {
        return claimService.getMade(user.getName());
    }

    @PostMapping("/claims/{id}/accept")
    public ClaimResponse accept(@PathVariable Long id, Principal user) {
        return claimService.accept(id, user.getName());
    }

    @PostMapping("/claims/{id}/reject")
    public ClaimResponse reject(@PathVariable Long id, Principal user) {
        return claimService.reject(id, user.getName());
    }
}
