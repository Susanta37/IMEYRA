<?php

test('legacy registration route redirects to shop onboarding', function () {
    $response = $this->get(route('register'));

    $response->assertRedirect(route('onboarding'));
});
